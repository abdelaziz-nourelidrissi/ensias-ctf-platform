import bcrypt

password = "Admin1234"
# Generate the hash matching your app's format
hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
print(hashed)