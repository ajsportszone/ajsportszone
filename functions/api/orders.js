import {json,readJson,cleanText,validPhone,serverError} from "../_shared/http.js";
export async function onRequestPost({request,env}) {
  try {
    if(!env.DB) return json({ok:false,error:"Database binding DB is missing."},503);
    const b=await readJson(request), name=cleanText(b.name,100), phone=cleanText(b.phone,25),
      address=cleanText(b.address,600), notes=cleanText(b.notes,1000);
    const raw=Array.isArray(b.items)?b.items.slice(0,30):[];
    if(!name || !validPhone(phone) || !address || !raw.length) return json({ok:false,error:"Please enter your name, valid phone, delivery address and at least one item."},400);
    const items=raw.map(x=>({name:cleanText(x?.name,120),quantity:Math.max(1,Math.min(20,parseInt(x?.quantity,10)||1))})).filter(x=>x.name);
    if(!items.length) return json({ok:false,error:"No valid items in the order."},400);
    await env.DB.prepare("INSERT INTO orders(customer_name,phone,address,items_json,notes,status,created_at) VALUES(?,?,?,?,?,'pending_confirmation',?)")
      .bind(name,phone,address,JSON.stringify(items),notes||null,new Date().toISOString()).run();
    return json({ok:true,message:"Your order enquiry has been received. We will contact you to confirm stock, delivery and final price."},201);
  } catch(e) {
    if(e instanceof SyntaxError || ["Request is too large.","Please send JSON data."].includes(e.message)) return json({ok:false,error:e.message},400);
    return serverError();
  }
}
