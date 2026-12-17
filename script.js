
console.log("Welcome to Adhil's Portfolio!");

const navigationLinks = document.querySelectorAll(".nav-links a");

navigationLinks.forEach(link => {
    link.addEventListener("click", () => {
        console.log("Navigating to:", link.textContent);
    });
});

// CONTACT FORM SUBMISSION

const contactForm = document.getElementById("contactForm");

if (contactForm) {
    contactForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const message = document.getElementById("message").value.trim();

        const formStatus = document.getElementById("formStatus");
        formStatus.textContent = "";
        const submitButton = contactForm.querySelector("button[type='submit']");

        if (!name || !email || !message) {
            formStatus.textContent = "Please fill in all fields.";
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "SENDING...";

        try {
            const response = await fetch("/api/messages", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name,
                    email,
                    message
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Something went wrong.");
            }

            formStatus.textContent = "Thank you! Your message has been received.";
            contactForm.reset();

        } catch (error) {
            formStatus.textContent = "Unable to send your message. Please try again.";
            console.error("Contact form error:", error);

        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "SEND MESSAGE ↗";
        }
    });
}
