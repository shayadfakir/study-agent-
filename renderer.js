// Renderer Script - This handles what happens on the screen
// It takes your input, sends it to the brain (query engine), and shows you the answer

const input = document.getElementById("queryInput");
const output = document.getElementById("output");
const closeBtn = document.getElementById("closeBtn");

// This function runs when you ask a question
async function runQuery() {
  const text = input.value.trim();
  if (!text) return; // Don't do anything if input is empty
  
  // Show loading indicator while thinking
  output.textContent = "…";
  
  // Send your question to the query engine and get the answer
  const result = await window.api.ask(text);
  
  // Display the answer
  output.textContent = result;
}

// Listen for keyboard shortcuts
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") runQuery(); // Press Enter to ask
  if (e.key === "Escape") window.api.hide(); // Press Escape to close
});

// Click the X button to close the window
closeBtn.addEventListener("click", () => window.api.hide());

// When the window opens, clear old input and get ready for new question
window.api.onFocusInput(() => {
  input.value = "";
  input.focus();
  output.textContent = "Ask about any subject, assignment number, or unit topics.";
});

// Focus on the input box as soon as the page loads
input.focus();
