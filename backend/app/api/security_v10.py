import hashlib,hmac,secrets

def password_hash(password, salt=None):
    salt=salt or secrets.token_hex(16)
    return salt+':'+hashlib.scrypt(password.encode(),salt=bytes.fromhex(salt),n=16384,r=8,p=1).hex()

def verify(password, stored):
    return hmac.compare_digest(password_hash(password,stored.split(':')[0]),stored)

def token_hash(token):
    return hashlib.sha256(token.encode()).hexdigest()
