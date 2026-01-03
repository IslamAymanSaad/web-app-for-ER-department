  const supabaseClient = window.supabase.createClient(
    "https://xkxcyimlqtsbsuvrakue.supabase.co",
    "sb_publishable_6aU6EMUqEx0aA0yDlYQjhg_sxSubJe1"
);

async function login() {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();
    const msg = document.getElementById("msg");

    if (!username || !password) {
        msg.style.color = "red";
        msg.innerText = "❌ Please fill all fields";
        return;
    }

     try {
        // جلب المستخدم حسب username فقط
        const { data: user, error } = await supabaseClient
            .from("staff")
            .select("*")
            .eq("username", username)
            .single();

        if (error) {
            msg.style.color = "red";
            msg.innerText = "❌ ERROR = CONNECT";
            console.error(error);
            return;
        }

        if (user.username!==username) {
            msg.style.color = "red";
            msg.innerText = "❌ Login failed: User not found";
            return;
        }

        // تحقق من كلمة المرور
        if (user.password !== password) {
            msg.style.color = "red";
            msg.innerText = "❌ Login failed: Wrong password";
            return;
        }

        // تسجيل الدخول ناجح
        msg.style.color = "green";
        msg.innerText = "✅ Welcome " + user.username;
        console.log(user);
        const role = user.role ? user.role.trim().toLowerCase() : "";
         // توجيه حسب الدور
         if (role === "doctor") {
    window.location.href = "QR.html";
} else if (role === "nurse") {
    window.location.href = "QR1.html";
} else if (role === "consultant") {
    window.location.href = "QR2.html";    
}else if (role === "adman") {
    window.location.href = "QR3.html";    
} 
 else {
    window.location.href = "dashboard.html";
}  
    } catch (e) {
        msg.style.color = "red";
        msg.innerText = "❌ ERROR = CONNECT";
        console.error(e);
    }
}
        // window.location.href = "dashboard.html";

   