document.addEventListener("DOMContentLoaded", function () {
  console.log("Ramzania Health Centre page loaded");

  // Footer year
  const yearSpan = document.getElementById("year");
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  const form = document.getElementById("appointmentForm");
  const statusText = document.getElementById("formStatus");
  const downloadBtn = document.getElementById("downloadSlipBtn");

  // YAHAN RECEPTION KA WHATSAPP NUMBER DAALO (country code ke saath, bina + ke)
  // Example: India number +91 98765 43210  => "919876543210"
  const RECEPTION_WHATSAPP = "918709458349"; // <-- isko apne real number se change karo

  // Last appointment data for PDF
  let lastAppointment = null;

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();

      const name = document.getElementById("patientName").value.trim();
      const phone = document.getElementById("patientPhone").value.trim();
      const date = document.getElementById("appointmentDate").value;
      const deptSelect = document.getElementById("department");
      const department = deptSelect ? deptSelect.value : "";
      const message = document.getElementById("message").value.trim();

      if (!name || !phone || !date) {
        statusText.textContent = "Please fill all required fields (Name, Phone, Date).";
        statusText.style.color = "red";
        if (downloadBtn) downloadBtn.style.display = "none";
        return;
      }

      if (phone.length < 8) {
        statusText.textContent = "Please enter a valid phone number.";
        statusText.style.color = "red";
        if (downloadBtn) downloadBtn.style.display = "none";
        return;
      }

      // Save appointment data for PDF
      lastAppointment = {
        name,
        phone,
        date,
        department: department || "Not specified",
        message,
      };

      statusText.textContent =
        "Thank you, " +
        name +
        ". Your appointment request has been submitted. " +
        "You can send details to reception on WhatsApp and download your appointment slip.";
      statusText.style.color = "green";

      // Show PDF download button
      if (downloadBtn) {
        downloadBtn.style.display = "inline-block";
      }

      // ✅ WHATSAPP MESSAGE BANANA
      const waLines = [
        "New Appointment Request - Ramzania Health Centre",
        "",
        "Name: " + lastAppointment.name,
        "Phone: " + lastAppointment.phone,
        "Preferred Date: " + lastAppointment.date,
        "Department: " + lastAppointment.department,
      ];

      if (lastAppointment.message) {
        waLines.push("Symptoms: " + lastAppointment.message);
      }

      const waText = waLines.join("\n");
      const encodedText = encodeURIComponent(waText);

      if (RECEPTION_WHATSAPP && RECEPTION_WHATSAPP.trim() !== "") {
        const waUrl = "https://wa.me/" + RECEPTION_WHATSAPP + "?text=" + encodedText;

      
        window.open(waUrl, "_blank");
      } else {
        console.warn("Reception WhatsApp number not set.");
      }

      // Form reset (optional)
      form.reset();
    });
  }

  
  if (downloadBtn) {
    downloadBtn.addEventListener("click", function () {
      if (!lastAppointment) {
        alert("No appointment data found. Please submit the form first.");
        return;
      }

      if (!window.jspdf || !window.jspdf.jsPDF) {
        alert("PDF library not loaded. Please check your internet connection.");
        return;
      }

      const { jsPDF } = window.jspdf;
      const doc = new jsPDF();

      doc.setFontSize(18);
      doc.text("Ramzania Health Centre", 20, 20);
      doc.setFontSize(12);
      doc.text("Address: madhuban road pakri dayal, pakri dayal - 845428, Bihar, India", 20, 28);
      doc.text("Phone: +91-8709458349 | Emergency: +91-8709458349", 20, 34);

      doc.line(20, 38, 190, 38);

      doc.setFontSize(14);
      doc.text("Appointment Slip", 20, 48);

      doc.setFontSize(12);
      doc.text("Patient Name: " + lastAppointment.name, 20, 60);
      doc.text("Phone Number: " + lastAppointment.phone, 20, 68);
      doc.text("Preferred Date: " + lastAppointment.date, 20, 76);
      doc.text("Department: " + lastAppointment.department, 20, 84);

      if (lastAppointment.message) {
        doc.text("Problem/Symptoms: ", 20, 94);
        const lines = doc.splitTextToSize(lastAppointment.message, 170);
        doc.text(lines, 20, 100);
      }

      doc.setFontSize(10);
      doc.text(
        "Note: This is a provisional appointment slip. Final confirmation will be done by the clinic.",
        20,
        280
      );

      doc.save("appointment-slip.pdf");
    });
  }
});
