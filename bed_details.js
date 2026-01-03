// ------------------- Supabase Setup -------------------
const supabaseClient = supabase.createClient(
  "https://xkxcyimlqtsbsuvrakue.supabase.co",
  "sb_publishable_6aU6EMUqEx0aA0yDlYQjhg_sxSubJe1"
);

// ------------------- Extract QR URL -------------------
const params = new URLSearchParams(window.location.search);
const scannedQrUrl = params.get('bed') || "https://hospital.com/bed/ER-BED-003";

// ------------------- Get Patient ID -------------------
async function getPatientId(qrUrl) {
    const { data, error } = await supabaseClient
        .from('er_beds')
        .select('bed_id,patient_id')
        .eq('QR_URL', qrUrl)
        .single();

    if (error || !data) {
        document.getElementById('bed-info').innerText = "❌ Bed not found";
        console.error(error);
        return null;
    }
    currentBedId = data.bed_id; // ✅ هنا
    return data.patient_id;
   
}

// ------------------- Get Patient Info -------------------
async function getPatientInfo(patientId) {
    const { data, error } = await supabaseClient
        .from('patient')
        .select('patient_name, age, chief_complain, mental, pain, doctor_id')
        .eq('patient_id', patientId)
        .single();

    if (error || !data) {
        document.getElementById('bed-info').innerText = "❌ Patient not found";
        console.error(error);
        return null;
    }

    currentPatient = data; // store globally
    return data;
}



// ------------------- Save Doctor Note -------------------
let currentBedId = null; // make sure it's global

async function saveUpdate() {
    const note = document.getElementById('doctor-note').value;

    if (!currentBedId) {
        document.getElementById('status').innerText = "❌ Bed not found";
        return;
    }

    // ✅ Get all checked checkboxes
    const selectedServices = Array.from(document.querySelectorAll('input[name="service"]:checked')).map(s => s.value);

    const lab_test = selectedServices.includes('lab');
    const radiology = selectedServices.includes('radiology');


    selectedServices.forEach(service => {
        if (service.value === 'lab') lab_test = false;
        if (service.value === 'radiology') radiology = false;
    });

    // Send data to Supabase
    const { error } = await supabaseClient
        .from('updata')
        .insert([
            {
                bed_id: currentBedId,
                up_data: note,
                lab_test: lab_test,
                radiology: radiology,
                doctor_id: currentPatient.doctor_id ,
                doctor_updata_time: new Date().toISOString()
            }
        ]);

    document.getElementById('status').innerText =
        error ? "❌ Failed to save" : "✅ Data saved successfully";
}


// ------------------- Display Data -------------------
async function showBedDetails() {
    const patientId = await getPatientId(scannedQrUrl);
    if (!patientId) return;

    const patient = await getPatientInfo(patientId);
    if (!patient) return;

    document.getElementById('bed-info').innerHTML = `
        <h3>Bed found ✅</h3>
        <div id="patient-data">
            <p><strong>Name:</strong> ${patient.patient_name}</p>
            <p><strong>Aga:</strong> ${patient.age}</p>
            <p><strong>chief_complain:</strong> ${patient.chief_complain}</p>
            <p><strong>pain:</strong> ${patient.pain}</p>
            <p><strong>mental:</strong> ${patient.mental}</p>

        </div>

        <div id="doctor-note-section">
            <textarea id="doctor-note" placeholder="doctor note"></textarea>
            <button id="save-btn">save note </button>
            <p id="status"></p>
       <div id="service-selection">
    <h4>Select the required service:</h4>
    <label>
        <input type="checkbox" name="service" value="lab">
        Lab Test
    </label>
    <label style="margin-left:20px;">
        <input type="checkbox" name="service" value="radiology">
        Radiology
    </label>
</div>

    `;

    document.getElementById('save-btn').onclick = saveUpdate;
}

// ------------------- Init -------------------
window.onload = showBedDetails;
