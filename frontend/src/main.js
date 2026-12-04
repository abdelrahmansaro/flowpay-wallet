const API_URL = "http://localhost:5000";

document.getElementById("transferForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const receiverEmail = document.getElementById("receiverEmail").value;
  const amount = document.getElementById("amount").value;

  const token = localStorage.getItem("token");

  if (!token) {
    document.getElementById("response").innerText = "You must login first.";
    return;
  }

  try {
    const res = await fetch(`${API_URL}/transfer`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({ receiverEmail, amount })
    });

    const data = await res.json();

    if (!res.ok) {
      document.getElementById("response").innerText = data.message;
      return;
    }

    document.getElementById("response").innerText =
      `Transfer successful: ${amount} sent to ${receiverEmail}`;

  } catch (error) {
    document.getElementById("response").innerText = "Network error";
  }
});

