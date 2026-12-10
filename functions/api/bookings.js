import {json,readJson,cleanText,validPhone,serverError} from "../_shared/http.js";
export async function onRequestPost({request,env}) {
  try {
    if(!env.DB) return json({ok:false,error:"Database binding DB is missing."},503);
    const b=await readJson(request), name=cleanText(b.name,100), phone=cleanText(b.phone,25),
      product=cleanText(b.product,160), size=cleanText(b.size,30), notes=cleanText(b.notes,1000);
    if(!name || !validPhone(phone)) return json({ok:false,error:"Please enter your name and valid phone number."},400);
    await env.DB.prepare("INSERT INTO bookings(name,phone,product,size,notes,status,created_at) VALUES(?,?,?,?,?,'pending',?)")
      .bind(name,phone,product||null,size||null,notes||null,new Date().toISOString()).run();
    return json({ok:true,message:"Your product enquiry has been received. We will contact you to confirm availability."},201);
  } catch(e) {
    if(e instanceof SyntaxError || ["Request is too large.","Please send JSON data."].includes(e.message)) return json({ok:false,error:e.message},400);
    return serverError();
  }
}
