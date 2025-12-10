// lib/auth.js
import jwt from 'jsonwebtoken';


const JWT_SECRET = process.env.JWT_SECRET || 'change-this-secret';
const TOKEN_EXP = '7d';


export function signToken(payload){
// minimal payload: { id, email, role }
const token = jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_EXP });
return token;
}


export function verifyToken(token){
try{
return jwt.verify(token, JWT_SECRET);
}catch(err){
return null;
}
}


export function extractTokenFromHeader(request){
const auth = request.headers.get('authorization') || '';
if(!auth) return null;
const parts = auth.split(' ');
if(parts.length !== 2) return null;
const [type, token] = parts;
if(type !== 'Bearer') return null;
return token;
}


// guard helpers
export async function requireAuth(request){
const token = extractTokenFromHeader(request);
if(!token) return { ok: false, status: 401, body: { message: 'Authorization required' } };
const payload = verifyToken(token);
if(!payload) return { ok: false, status: 401, body: { message: 'Invalid or expired token' } };
return { ok: true, payload };
}


export function requireRole(payload, allowedRoles){
if(!payload || !payload.role) return false;
return allowedRoles.includes(payload.role);
}