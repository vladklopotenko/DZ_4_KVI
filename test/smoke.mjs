import assert from 'node:assert/strict';
import { randomUUID, createHmac, createHash } from 'node:crypto';
import pg from 'pg';
import 'dotenv/config';
const base=process.env.API_URL||'http://localhost:3000';
async function req(method,path,body,expected,token){
 const headers={};if(body!==undefined)headers['content-type']='application/json';if(token)headers.authorization='Bearer '+token;
 const r=await fetch(base+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)});
 const text=await r.text();if(expected!==undefined)assert.equal(r.status,expected,`${method} ${path}: ${text}`);
 return {status:r.status,data:text?JSON.parse(text):null};
}
const suffix=randomUUID(), password='SmokePassword123!';
const email=`user-${suffix}@example.com`, otherEmail=`other-${suffix}@example.com`;
const user=(await req('POST','/auth/register',{email,password,role:'admin'},201)).data;
assert.equal(user.role,'user');assert.ok(!('passwordHash' in user));
await req('POST','/auth/register',{email,password},409);
await req('POST','/auth/register',{email:otherEmail,password},201);
const login=async(email,password)=>(await req('POST','/auth/login',{email,password},200)).data;
const u=await login(email,password),other=await login(otherEmail,password),admin=await login(process.env.ADMIN_EMAIL,process.env.ADMIN_PASSWORD);
const bad1=await req('POST','/auth/login',{email,password:'wrong'},401),bad2=await req('POST','/auth/login',{email:'missing-'+email,password:'wrong'},401);assert.equal(bad1.data.message,bad2.data.message);
await req('GET','/auth/me',undefined,401);await req('GET','/auth/me',undefined,401,'bad');assert.equal((await req('GET','/auth/me',undefined,200,u.accessToken)).data.id,user.id);
await req('GET','/films',undefined,200);await req('GET','/bookings',undefined,401);await req('GET','/bookings',undefined,403,u.accessToken);
const film=(await req('POST','/films',{title:'Smoke '+suffix,durationMinutes:100,releaseYear:2025},201,admin.accessToken)).data;
const hall=(await req('POST','/halls',{name:'Smoke '+suffix,rows:3,seatsPerRow:5},201,admin.accessToken)).data;
const startsAt=new Date(Date.now()+172800000).toISOString();
const showing=(await req('POST','/showings',{filmId:film.id,hallId:hall.id,startsAt,price:12500},201,admin.accessToken)).data;
const path=`/showings/${showing.id}/bookings`,seatPath=`/showings/${showing.id}/seats`;
const a=[{row:1,seat:1},{row:1,seat:2}],b=[{row:1,seat:1},{row:2,seat:1}];
await req('POST',path,{seats:a},401);await req('POST',path,{seats:[a[0],a[0]]},400,u.accessToken);
const results=await Promise.all([req('POST',path,{seats:a,userId:'ignored'},undefined,u.accessToken),req('POST',path,{seats:b},undefined,u.accessToken)]);
assert.deepEqual(results.map(r=>r.status).sort(),[201,409]);const booking=results.find(r=>r.status===201).data;assert.equal(booking.userId,user.id);assert.equal(booking.totalPrice,25000);
assert.equal((await req('GET',seatPath,undefined,200)).data.filter(s=>s.isBooked).length,2);
assert.equal((await req('GET','/bookings/my',undefined,200,u.accessToken)).data[0].id,booking.id);
assert.equal((await req('GET','/bookings/my',undefined,200,other.accessToken)).data.length,0);
await req('DELETE',`/bookings/${booking.id}`,undefined,403,other.accessToken);
await req('DELETE',`/bookings/${booking.id}`,undefined,204,u.accessToken);
assert.equal((await req('GET',seatPath,undefined,200)).data.filter(s=>s.isBooked).length,0);
const second=(await req('POST',path,{seats:a},201,u.accessToken)).data;await req('DELETE',`/bookings/${second.id}`,undefined,204,admin.accessToken);
await req('POST','/auth/logout',{refreshToken:u.refreshToken},404,other.accessToken);
const rotated=await Promise.all([req('POST','/auth/refresh',{refreshToken:u.refreshToken}),req('POST','/auth/refresh',{refreshToken:u.refreshToken})]);assert.deepEqual(rotated.map(r=>r.status).sort(),[200,401]);
const pair=rotated.find(r=>r.status===200).data;await req('POST','/auth/logout',{refreshToken:pair.refreshToken},204,pair.accessToken);await req('POST','/auth/refresh',{refreshToken:pair.refreshToken},401);
// Expired access token: valid signature but past exp.
const encode=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
const expiredPayload=encode({sub:user.id,role:'user',exp:Math.floor(Date.now()/1000)-1});
const unsigned=encode({alg:'HS256',typ:'JWT'})+'.'+expiredPayload;
const expiredAccess=unsigned+'.'+createHmac('sha256',process.env.JWT_SECRET).update(unsigned).digest('base64url');
await req('GET','/auth/me',undefined,401,expiredAccess);
// Force expiration of a test-only refresh row without waiting seven days.
const expiring=await login(email,password);
const db=new pg.Client({host:process.env.DB_HOST,port:Number(process.env.DB_PORT),user:process.env.DB_USER,password:process.env.DB_PASSWORD,database:process.env.DB_NAME});
await db.connect();
try {await db.query('UPDATE refresh_tokens SET expires_at = now() - interval \'1 second\' WHERE token_hash = $1',[createHash('sha256').update(expiring.refreshToken).digest('hex')]);} finally {await db.end();}
await req('POST','/auth/refresh',{refreshToken:expiring.refreshToken},401);
console.log('Smoke tests passed: authorization, ownership, concurrent booking and refresh rotation.');
