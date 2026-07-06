from flask import Flask, request, Response
from flask_cors import CORS
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
import mysql.connector
from mysql.connector import Error
import bcrypt
import datetime
import json
import os
from datetime import timedelta
from decimal import Decimal

app = Flask(__name__)
CORS(app)

# JWT Configuration
app.config['JWT_SECRET_KEY'] = 'gestion-scolaire-secret-key-2026'
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=8)
jwt = JWTManager(app)

# DB Configuration
DB_CONFIG = {
    'host': os.environ.get('DB_HOST', 'localhost'),
    'user': os.environ.get('DB_USER', 'root'),
    'password': os.environ.get('DB_PASSWORD', ''),
    'database': os.environ.get('DB_NAME', 'gestion_scolaire'),
    'port': int(os.environ.get('DB_PORT', 3306)),
    'charset': 'utf8mb4',
    'use_unicode': True
}

def _json_serial(obj):
    """Sérialise les types MySQL non supportés nativement: datetime, date, Decimal."""
    if isinstance(obj, (datetime.datetime, datetime.date)):
        return obj.isoformat()
    if isinstance(obj, Decimal):
        return float(obj)
    raise TypeError(f"Type non sérialisable: {type(obj)}")

def jsonify(data, status=200):
    """Remplace jsonify de Flask — force UTF-8 + gère datetime/Decimal de MySQL."""
    return Response(
        json.dumps(data, ensure_ascii=False, default=_json_serial),
        status=status,
        mimetype='application/json; charset=utf-8'
    )

def get_db():
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        c = conn.cursor()
        c.execute("SET NAMES utf8mb4")
        c.execute("SET CHARACTER SET utf8mb4")
        c.execute("SET character_set_connection=utf8mb4")
        c.close()
        return conn
    except Error as e:
        raise Exception(f"Erreur de connexion a la base de donnees: {e}")


# AUTH

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email', '').strip()
    password = data.get('password', '').strip()

    if not email or not password:
        return jsonify({'error': 'Email et mot de passe requis'}), 400

    conn = get_db()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM utilisateurs WHERE email = %s AND actif = 1", (email,))
    user = cursor.fetchone()
    cursor.close()
    conn.close()

    if not user:
        return jsonify({'error': 'Identifiants incorrects'}), 401

    if not bcrypt.checkpw(password.encode('utf-8'), user['mot_de_passe'].encode('utf-8')):
        return jsonify({'error': 'Identifiants incorrects'}), 401

    token = create_access_token(identity=json.dumps({
        'id': user['id'],
        'role': user['role'],
        'nom': user['nom'],
        'prenom': user['prenom']
    }))

    return jsonify({
        'token': token,
        'user': {
            'id': user['id'],
            'nom': user['nom'],
            'prenom': user['prenom'],
            'email': user['email'],
            'role': user['role']
        }
    })


@app.route('/api/auth/logout', methods=['POST'])
@jwt_required()
def logout():
    return jsonify({'message': 'Deconnexion reussie'})


# ENSEIGNANTS

@app.route('/api/enseignants', methods=['GET'])
@jwt_required()
def get_enseignants():
    conn = get_db()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("""
        SELECT u.id, u.nom, u.prenom, u.email, u.actif,
               e.specialite, e.telephone
        FROM utilisateurs u
        JOIN enseignants e ON u.id = e.utilisateur_id
        WHERE u.role = 'enseignant'
        ORDER BY u.nom, u.prenom
    """)
    enseignants = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(enseignants)


@app.route('/api/enseignants', methods=['POST'])
@jwt_required()
def create_enseignant():
    identity = json.loads(get_jwt_identity())
    if identity['role'] != 'administrateur':
        return jsonify({'error': 'Acces refuse'}), 403

    data = request.get_json()
    required = ['nom', 'prenom', 'email', 'mot_de_passe']
    for field in required:
        if not data.get(field):
            return jsonify({'error': f'Champ requis: {field}'}), 400

    hashed = bcrypt.hashpw(data['mot_de_passe'].encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

    conn = get_db()
    cursor = conn.cursor()
    try:
        cursor.execute("""
            INSERT INTO utilisateurs (nom, prenom, email, mot_de_passe, role)
            VALUES (%s, %s, %s, %s, 'enseignant')
        """, (data['nom'], data['prenom'], data['email'], hashed))
        user_id = cursor.lastrowid

        cursor.execute("""
            INSERT INTO enseignants (utilisateur_id, specialite, telephone)
            VALUES (%s, %s, %s)
        """, (user_id, data.get('specialite', ''), data.get('telephone', '')))

        conn.commit()
        return jsonify({'message': 'Enseignant cree avec succes', 'id': user_id}), 201
    except Error as e:
        conn.rollback()
        if 'Duplicate entry' in str(e):
            return jsonify({'error': 'Cet email est deja utilise'}), 409
        return jsonify({'error': str(e)}), 500
    finally:
        cursor.close()
        conn.close()


# ETUDIANTS

@app.route('/api/etudiants', methods=['GET'])
@jwt_required()
def get_etudiants():
    conn = get_db()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("""
        SELECT u.id, u.nom, u.prenom, u.email, u.actif,
               et.cne, et.date_naissance, et.groupe_id,
               g.nom AS groupe_nom, c.nom AS classe_nom
        FROM utilisateurs u
        JOIN etudiants et ON u.id = et.utilisateur_id
        LEFT JOIN groupes g ON et.groupe_id = g.id
        LEFT JOIN classes c ON g.classe_id = c.id
        WHERE u.role = 'eleve'
        ORDER BY u.nom, u.prenom
    """)
    etudiants = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(etudiants)


@app.route('/api/etudiants', methods=['POST'])
@jwt_required()
def create_etudiant():
    identity = json.loads(get_jwt_identity())
    if identity['role'] != 'administrateur':
        return jsonify({'error': 'Acces refuse'}), 403

    data = request.get_json()
    required = ['nom', 'prenom', 'email', 'cne']
    for field in required:
        if not data.get(field):
            return jsonify({'error': f'Champ requis: {field}'}), 400

    mot_de_passe = data.get('mot_de_passe', data['cne'])
    hashed = bcrypt.hashpw(mot_de_passe.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

    conn = get_db()
    cursor = conn.cursor()
    try:
        cursor.execute("""
            INSERT INTO utilisateurs (nom, prenom, email, mot_de_passe, role)
            VALUES (%s, %s, %s, %s, 'eleve')
        """, (data['nom'], data['prenom'], data['email'], hashed))
        user_id = cursor.lastrowid

        cursor.execute("""
            INSERT INTO etudiants (utilisateur_id, cne, date_naissance)
            VALUES (%s, %s, %s)
        """, (user_id, data['cne'], data.get('date_naissance')))

        conn.commit()
        return jsonify({'message': 'Etudiant cree avec succes', 'id': user_id}), 201
    except Error as e:
        conn.rollback()
        if 'Duplicate entry' in str(e):
            return jsonify({'error': 'Cet email ou CNE est deja utilise'}), 409
        return jsonify({'error': str(e)}), 500
    finally:
        cursor.close()
        conn.close()


@app.route('/api/etudiants/<int:etudiant_id>', methods=['PUT'])
@jwt_required()
def update_etudiant(etudiant_id):
    identity = json.loads(get_jwt_identity())
    if identity['role'] != 'administrateur':
        return jsonify({'error': 'Acces refuse'}), 403

    data = request.get_json()
    conn = get_db()
    cursor = conn.cursor()
    try:
        cursor.execute("""
            UPDATE utilisateurs SET nom=%s, prenom=%s, email=%s
            WHERE id=%s AND role='eleve'
        """, (data['nom'], data['prenom'], data['email'], etudiant_id))
        cursor.execute("""
            UPDATE etudiants SET cne=%s, date_naissance=%s
            WHERE utilisateur_id=%s
        """, (data.get('cne'), data.get('date_naissance'), etudiant_id))
        conn.commit()
        return jsonify({'message': 'Etudiant modifie avec succes'})
    except Error as e:
        conn.rollback()
        return jsonify({'error': str(e)}), 500
    finally:
        cursor.close()
        conn.close()


@app.route('/api/etudiants/<int:etudiant_id>', methods=['DELETE'])
@jwt_required()
def delete_etudiant(etudiant_id):
    identity = json.loads(get_jwt_identity())
    if identity['role'] != 'administrateur':
        return jsonify({'error': 'Acces refuse'}), 403

    conn = get_db()
    cursor = conn.cursor()
    try:
        cursor.execute("UPDATE utilisateurs SET actif=0 WHERE id=%s AND role='eleve'", (etudiant_id,))
        conn.commit()
        return jsonify({'message': 'Etudiant supprime avec succes'})
    except Error as e:
        conn.rollback()
        return jsonify({'error': str(e)}), 500
    finally:
        cursor.close()
        conn.close()


# CLASSES

@app.route('/api/classes', methods=['GET'])
@jwt_required()
def get_classes():
    conn = get_db()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("""
        SELECT c.*,
               COUNT(DISTINCT g.id) AS nb_groupes,
               COUNT(DISTINCT et.utilisateur_id) AS nb_etudiants
        FROM classes c
        LEFT JOIN groupes g ON c.id = g.classe_id
        LEFT JOIN etudiants et ON g.id = et.groupe_id
        GROUP BY c.id
        ORDER BY c.annee, c.niveau, c.specialite
    """)
    classes = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(classes)


@app.route('/api/classes', methods=['POST'])
@jwt_required()
def create_classe():
    identity = json.loads(get_jwt_identity())
    if identity['role'] != 'administrateur':
        return jsonify({'error': 'Acces refuse'}), 403

    data = request.get_json()
    conn = get_db()
    cursor = conn.cursor()
    try:
        cursor.execute("""
            INSERT INTO classes (nom, annee, niveau, specialite)
            VALUES (%s, %s, %s, %s)
        """, (data['nom'], data['annee'], data['niveau'], data.get('specialite', '')))
        classe_id = cursor.lastrowid
        conn.commit()
        return jsonify({'message': 'Classe creee avec succes', 'id': classe_id}), 201
    except Error as e:
        conn.rollback()
        return jsonify({'error': str(e)}), 500
    finally:
        cursor.close()
        conn.close()


# GROUPES

@app.route('/api/classes/<int:classe_id>/groupes', methods=['GET'])
@jwt_required()
def get_groupes(classe_id):
    conn = get_db()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("""
        SELECT g.*, COUNT(et.utilisateur_id) AS nb_etudiants
        FROM groupes g
        LEFT JOIN etudiants et ON g.id = et.groupe_id
        WHERE g.classe_id = %s
        GROUP BY g.id
    """, (classe_id,))
    groupes = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(groupes)


@app.route('/api/classes/<int:classe_id>/groupes', methods=['POST'])
@jwt_required()
def create_groupe(classe_id):
    identity = json.loads(get_jwt_identity())
    if identity['role'] != 'administrateur':
        return jsonify({'error': 'Acces refuse'}), 403

    data = request.get_json()
    conn = get_db()
    cursor = conn.cursor()
    try:
        cursor.execute("""
            INSERT INTO groupes (nom, classe_id)
            VALUES (%s, %s)
        """, (data['nom'], classe_id))
        groupe_id = cursor.lastrowid
        conn.commit()
        return jsonify({'message': 'Groupe cree avec succes', 'id': groupe_id}), 201
    except Error as e:
        conn.rollback()
        return jsonify({'error': str(e)}), 500
    finally:
        cursor.close()
        conn.close()


@app.route('/api/etudiants/<int:etudiant_id>/groupe', methods=['PUT'])
@jwt_required()
def affecter_groupe(etudiant_id):
    identity = json.loads(get_jwt_identity())
    if identity['role'] != 'administrateur':
        return jsonify({'error': 'Acces refuse'}), 403

    data = request.get_json()
    conn = get_db()
    cursor = conn.cursor()
    try:
        cursor.execute("""
            UPDATE etudiants SET groupe_id=%s WHERE utilisateur_id=%s
        """, (data['groupe_id'], etudiant_id))
        conn.commit()
        return jsonify({'message': 'Groupe affecte avec succes'})
    except Error as e:
        conn.rollback()
        return jsonify({'error': str(e)}), 500
    finally:
        cursor.close()
        conn.close()


# MATIERES

@app.route('/api/matieres', methods=['GET'])
@jwt_required()
def get_matieres():
    conn = get_db()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM matieres ORDER BY intitule")
    matieres = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(matieres)


@app.route('/api/matieres', methods=['POST'])
@jwt_required()
def create_matiere():
    identity = json.loads(get_jwt_identity())
    if identity['role'] != 'administrateur':
        return jsonify({'error': 'Acces refuse'}), 403

    data = request.get_json()
    conn = get_db()
    cursor = conn.cursor()
    try:
        cursor.execute("""
            INSERT INTO matieres (code, intitule)
            VALUES (%s, %s)
        """, (data['code'], data['intitule']))
        matiere_id = cursor.lastrowid
        conn.commit()
        return jsonify({'message': 'Matiere creee avec succes', 'id': matiere_id}), 201
    except Error as e:
        conn.rollback()
        if 'Duplicate entry' in str(e):
            return jsonify({'error': 'Ce code de matiere existe deja'}), 409
        return jsonify({'error': str(e)}), 500
    finally:
        cursor.close()
        conn.close()


# STATS

@app.route('/api/stats', methods=['GET'])
@jwt_required()
def get_stats():
    conn = get_db()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT COUNT(*) AS total FROM utilisateurs WHERE role='enseignant' AND actif=1")
    nb_enseignants = cursor.fetchone()['total']
    cursor.execute("SELECT COUNT(*) AS total FROM utilisateurs WHERE role='eleve' AND actif=1")
    nb_etudiants = cursor.fetchone()['total']
    cursor.execute("SELECT COUNT(*) AS total FROM classes")
    nb_classes = cursor.fetchone()['total']
    cursor.execute("SELECT COUNT(*) AS total FROM matieres")
    nb_matieres = cursor.fetchone()['total']
    cursor.close()
    conn.close()
    return jsonify({
        'nb_enseignants': nb_enseignants,
        'nb_etudiants': nb_etudiants,
        'nb_classes': nb_classes,
        'nb_matieres': nb_matieres
    })


if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
