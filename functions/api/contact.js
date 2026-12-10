import {json,readJson,cleanText,validPhone,serverError} from "../_shared/http.js";
export async function onRequestPost({request,env}) {
  try {
    if(!env.DB) return json({ok:false,error:"Database binding DB is missing."},503);
    const b=await readJson(request), name=cleanText(b.name,100), phone=cleanText(b.phone,25),
      email=cleanText(b.email,160), message=cleanText(b.message,2000);
    if(!name || !validPhone(phone) || !message) return json({ok:false,error:"Please enter your name, valid phone number and message."},400);
    if(email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ok:false,error:"Please enter a valid email."},400);
    await env.DB.prepare("INSERT INTO contacts(name,phone,email,message,created_at) VALUES(?,?,?,?,?)")
      .bind(name,phone,email||null,message,new Date().toISOString()).run();
    return json({ok:true,message:"Your enquiry has been received."},201);
  } catch(e) {
    if(e instanceof SyntaxError || ["Request is too large.","Please send JSON data."].includes(e.message)) return json({ok:false,error:e.message},400);
    return serverError();
  }
}
