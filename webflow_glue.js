/**
 * TerraParse Webflow Bridge
 * 
 * This script connects your Webflow form to the TerraParse backend API.
 * Paste this into Webflow's "Before </body>" custom code section.
 * 
 * REQUIRED: Update the API_URL constant with your deployed backend URL.
 */

(function() {
  // ===========================
  // CONFIGURATION
  // ===========================
  // Update this URL to your deployed Railway/Render backend
  const API_URL = "http://localhost:8000/api/parse"; // Change to your production URL
  
  // DOM element IDs (must match your Webflow setup)
  const SELECTORS = {
    inputText: "#input-text",        // Textarea for raw text input
    targetFields: "#target-fields",  // Input field for target fields (comma-separated)
    submitBtn: "#submit-btn",        // Submit button
    outputResult: "#output-result",  // Output display area
    loadingSpinner: "#loading-spinner" // Loading indicator
  };

  // ===========================
  // INITIALIZATION
  // ===========================
  function init() {
    console.log("TerraParse Bridge initialized");
    
    const submitBtn = document.querySelector(SELECTORS.submitBtn);
    if (!submitBtn) {
      console.error("Submit button not found. Check your Webflow element ID.");
      return;
    }

    submitBtn.addEventListener("click", handleSubmit);
  }

  // ===========================
  // EVENT HANDLERS
  // ===========================
  async function handleSubmit(event) {
    event.preventDefault();
    
    // Get input values
    const rawText = document.querySelector(SELECTORS.inputText);
    const targetFieldsInput = document.querySelector(SELECTORS.targetFields);
    
    if (!rawText || !targetFieldsInput) {
      showError("Input elements not found. Check your Webflow IDs.");
      return;
    }

    const textValue = rawText.value?.trim();
    const fieldsValue = targetFieldsInput.value?.trim();

    // Validate inputs
    if (!textValue) {
      showError("Please enter text to parse.");
      return;
    }

    if (!fieldsValue) {
      showError("Please specify target fields (e.g., Name, Email, Date).");
      return;
    }

    // Show loading state
    showLoading(true);
    clearOutput();

    try {
      // Prepare request payload
      const payload = {
        raw_text: textValue,
        target_fields: fieldsValue
      };

      console.log("Sending request to:", API_URL);
      console.log("Payload:", payload);

      // Make API call
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      // Handle HTTP errors
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `HTTP ${response.status}: ${response.statusText}`);
      }

      // Parse and display response
      const data = await response.json();
      console.log("Response received:", data);

      if (data.success) {
        displayResults(data.extracted_data);
      } else {
        showError(data.error || "Parsing failed. Please try again.");
      }
    } catch (error) {
      console.error("Error:", error);
      showError(`Error: ${error.message}`);
    } finally {
      showLoading(false);
    }
  }

  // ===========================
  // UI HELPERS
  // ===========================
  function showLoading(isLoading) {
    const spinner = document.querySelector(SELECTORS.loadingSpinner);
    if (spinner) {
      spinner.style.display = isLoading ? "block" : "none";
    }
  }

  function clearOutput() {
    const output = document.querySelector(SELECTORS.outputResult);
    if (output) {
      output.innerHTML = "";
    }
  }

  function displayResults(data) {
    const output = document.querySelector(SELECTORS.outputResult);
    if (!output) {
      console.error("Output element not found");
      return;
    }

    // Format JSON with proper indentation
    const formattedJson = JSON.stringify(data, null, 2);

    // Create HTML for display
    output.innerHTML = `
      <div style="background: #f5f5f5; padding: 16px; border-radius: 8px; font-family: 'Monaco', 'Courier New', monospace; font-size: 14px; overflow-x: auto;">
        <pre style="margin: 0; white-space: pre-wrap; word-wrap: break-word; color: #333;">${escapeHtml(formattedJson)}</pre>
      </div>
      <div style="margin-top: 12px;">
        <button id="copy-btn" style="padding: 8px 16px; background: #0070f3; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 14px;">
          Copy JSON
        </button>
      </div>
    `;

    // Add copy functionality
    const copyBtn = output.querySelector("#copy-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        navigator.clipboard.writeText(formattedJson).then(() => {
          copyBtn.textContent = "Copied!";
          setTimeout(() => {
            copyBtn.textContent = "Copy JSON";
          }, 2000);
        }).catch(err => {
          console.error("Copy failed:", err);
          showError("Failed to copy to clipboard");
        });
      });
    }
  }

  function showError(message) {
    const output = document.querySelector(SELECTORS.outputResult);
    if (output) {
      output.innerHTML = `
        <div style="background: #ffebee; border-left: 4px solid #f44336; padding: 16px; border-radius: 4px; color: #c62828; font-family: 'Segoe UI', sans-serif;">
          <strong>Error:</strong> ${escapeHtml(message)}
        </div>
      `;
    }
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  // ===========================
  // START
  // ===========================
  // Wait for DOM to be ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
