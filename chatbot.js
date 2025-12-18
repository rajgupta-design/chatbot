(function () {
  if (window.__MINNEE_CHATBOT_LOADED__) return;
  window.__MINNEE_CHATBOT_LOADED__ = true;
  // 1. INJECT ENHANCED CSS
  const css = `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800;900&display=swap');
        #minnee-chatbot-root {
    all: initial;
    font-family: "Poppins", sans-serif;
  }

  #minnee-chatbot-root * {
    box-sizing: border-box;
    font-family: "Poppins", sans-serif;
  }
        
        #minnee-chatbot-root .chatbot { position: fixed; width: 668px; height: 695px; bottom: 60px; right: 40px; background: white; border-radius: 10px; box-shadow: 0 15px 45px rgba(0,0,0,.15); opacity: 0; transform: scale(.85); pointer-events: none; transition: 0.25s ease; z-index: 1000; }
        #minnee-chatbot-root .chatbot.open { opacity: 1; transform: scale(1); pointer-events: auto; }
        #minnee-chatbot-root .open-btn { position: fixed; bottom: 40px; right: 40px; background: #6f56ff; color: white; border: none; padding: 14px 22px; border-radius: 12px; cursor: pointer; z-index: 1001; }
        
        #minnee-chatbot-root .chat-header { position: relative; width: 100%; height: 122px; border-radius: 10px 10px 0 0; background: #6f56ff; overflow: hidden; }
        #minnee-chatbot-root .header-text { position: absolute; top: 18px; left: 22px; z-index: 5; color: white; }
        #minnee-chatbot-root .close-btn { position: absolute; top: 8px; right: 8px; width: 28px; height: 28px; color: white; background: rgba(255,255,255,0.1); border-radius: 10px; border: none; cursor: pointer; }
        
        #minnee-chatbot-root .chat-body { position: absolute; top: 115px; bottom: 60px; left: 0; right: 0; padding: 20px 24px; overflow-y: auto; display: flex; flex-direction: column; }
        
        /* CATEGORY BUTTON STYLES */
        #minnee-chatbot-root .category-row { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 15px; }
        #minnee-chatbot-root .cat { padding: 7px 16px; border-radius: 40px; background: transparent; border: 1px solid; cursor: pointer; font-size: 12px; font-weight: 500; transition: 0.25s; }
        
        #minnee-chatbot-root .purple { border-color: #7b63ff; color: #6f56ff; }
        #minnee-chatbot-root .purple.active, #minnee-chatbot-root .purple:hover { background: #5b54f5; color: #fff; }
        
        #minnee-chatbot-root .green { border-color: #57d77b; color: #2f9d51; }
        #minnee-chatbot-root .green.active, #minnee-chatbot-root .green:hover { background: #00b159; color: #fff; }
        
        #minnee-chatbot-root .orange { border-color: #ffb46a; color: #e57b22; }
        #minnee-chatbot-root .orange.active, #minnee-chatbot-root .orange:hover { background: #ff9800; color: #fff; }

        #minnee-chatbot-root .suggestions { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 20px; }
        #minnee-chatbot-root .chip { padding: 7px 14px; background: #f2f2f2; border-radius: 30px; border: none; font-size: 12px; cursor: pointer; transition: background 0.2s; }
        #minnee-chatbot-root .chip:hover { background: #e0e0e0; }

        #minnee-chatbot-root .chat-messages { display: flex; flex-direction: column; gap: 10px; }
        #minnee-chatbot-root .msg-bubble { align-self: flex-end; background: #5D5FEF; color: white; border-radius: 15px; padding: 8px 12px; font-size: 12px; max-width: 70%; }
        #minnee-chatbot-root .bot-bubble { align-self: flex-start; background: #f1f1f1; color: #333; }

        #minnee-chatbot-root .chat-footer { position: absolute; bottom: 10px; left: 16px; right: 16px; display: flex; gap: 10px; background: white; border: 1px solid #eee; padding: 5px; border-radius: 10px; }
        #minnee-chatbot-root .chat-footer input { flex: 1; border: none; outline: none; padding-left: 10px; }
        #minnee-chatbot-root .send-btn { background: #6f56ff; border: none; color: white; padding: 5px 15px; border-radius: 8px; cursor: pointer; }
    `;
  const styleSheet = document.createElement("style");
  styleSheet.innerText = css;
  document.head.appendChild(styleSheet);

  // 2. DATA FOR CATEGORIES
  const QUESTIONS = {
    purchase: ["Last PO creation details", "ASN creation", "LR", "PO edit changes barcode?"],
    planning: ["How is planning done?", "Calculate material requirement?", "View planning dashboard"],
    sales: ["How to create Sales Order?", "Check dispatch schedule", "Cancel Sales Order"]
  };

  // 3. RENDER HTML structure
  document.body.insertAdjacentHTML('beforeend', `
        <div id="minnee-chatbot-root">
          <button id="openChat" class="open-btn">Chat with Minnee 👋</button>
        <div id="chatbot" class="chatbot">
            <div class="chat-header">
                <div class="header-text">
                    <h2>Hii, Good Morning 👋</h2>
                    <p>How can I assist you today?</p>
                </div>
                <button id="closeChat" class="close-btn">×</button>
            </div>
            <div class="chat-body">
                <div class="category-row">
                    <button class="cat purple active" data-cat="purchase">Purchase Order</button>
                    <button class="cat green" data-cat="planning">Planning</button>
                    <button class="cat orange" data-cat="sales">Sales Order</button>
                </div>
                <div id="suggestionsBox" class="suggestions"></div>
                <div id="chatMessages" class="chat-messages"></div>
            </div>
            <div class="chat-footer">
                <input id="poInput" placeholder="Ask anything...">
                <button id="sendMsgBtn" class="send-btn">Send</button>
            </div>
        </div>
        </div>
    `);

  // 4. LOGIC & EVENT LISTENERS
  const chatbot = document.getElementById("chatbot");
  const openBtn = document.getElementById("openChat");
  const closeBtn = document.getElementById("closeChat");
  const suggestionsBox = document.getElementById("suggestionsBox");
  const chatMessages = document.getElementById("chatMessages");
  const poInput = document.getElementById("poInput");

  // Toggle Chat
  openBtn.onclick = () => { chatbot.classList.add("open"); openBtn.style.display = "none"; };
  closeBtn.onclick = () => { chatbot.classList.remove("open"); openBtn.style.display = "block"; };

  // Function to update chips based on category
  function updateSuggestions(category) {
    suggestionsBox.innerHTML = "";
    QUESTIONS[category].forEach(text => {
      const btn = document.createElement("button");
      btn.className = "chip";
      btn.innerText = text;
      btn.onclick = () => {
        addUserBubble(text);
        setTimeout(() => addBotBubble("Processing your request for: " + text), 600);
      };
      suggestionsBox.appendChild(btn);
    });
  }

  // Handle Category Clicks
  document.querySelectorAll(".cat").forEach(btn => {
    btn.onclick = () => {
      // Remove active class from all
      document.querySelectorAll(".cat").forEach(b => b.classList.remove("active"));
      // Add to clicked
      btn.classList.add("active");
      // Update the suggestion chips
      updateSuggestions(btn.getAttribute("data-cat"));
    };
  });

  function addUserBubble(text) {
    const div = document.createElement("div");
    div.className = "msg-bubble";
    div.innerText = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function addBotBubble(text) {
    const div = document.createElement("div");
    div.className = "msg-bubble bot-bubble";
    div.innerText = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  // Initial Load
  updateSuggestions("purchase");

  // Send Button Logic
  document.getElementById("sendMsgBtn").onclick = () => {
    const val = poInput.value.trim();
    if (val) {
      addUserBubble(val);
      poInput.value = "";
      // Hide categories after start
      document.querySelector(".category-row").style.display = "none";
      suggestionsBox.style.display = "none";
    }
  };
})();
