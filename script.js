const output = document.getElementById("output");
const buttons = Array.from(document.querySelectorAll(".buttons-grid button"));
const themeToggle = document.getElementById("theme-toggle");
const tiltWrapper = document.getElementById("tilt-wrapper");
const calculator = document.getElementById("calculator");
let string = "";

/* ===== Theme Toggle ===== */
function initThemeToggle(){
  const savedTheme = localStorage.getItem("premium-calculator-theme") || "dark";
  if (savedTheme === "light"){
    document.body.classList.add("light-mode");
  }

  if (themeToggle){
    themeToggle.addEventListener("click", ()=>{
      document.body.classList.toggle("light-mode");
      const isLight = document.body.classList.contains("light-mode");
      localStorage.setItem("premium-calculator-theme", isLight ? "light" : "dark");
    });
  }
}

/* ===== Calculator Logic ===== */
function appendValue(val){
  // Prevent leading operators
  if (string === "" && ['+','-','*','/','%'].includes(val)) return;
  
  // Basic validation to avoid multiple operators in a row
  const lastChar = string.slice(-1);
  if (['+','-','*','/','%','.'].includes(val) && ['+','-','*','/','%','.'].includes(lastChar)) {
    string = string.slice(0, -1) + val;
  } else {
    string += val;
  }
  updateDisplay(string);
}

function updateDisplay(val) {
  output.value = val;
  // Automatically scroll to the end
  output.scrollLeft = output.scrollWidth;
}

/* ===== 3D Tilt Effect ===== */
if (tiltWrapper && calculator) {
  tiltWrapper.addEventListener("mousemove", (e) => {
    // Only apply on larger screens, disable on touch
    if (window.innerWidth < 768) return;
    
    const rect = tiltWrapper.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    // Max 10 deg rotation for subtlety
    const rotateX = ((y - centerY) / centerY) * -10; 
    const rotateY = ((x - centerX) / centerX) * 10;
    
    // Smooth transition removal for instant mouse drag reaction
    calculator.style.transition = `transform 0.1s`;
    calculator.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
  });

  tiltWrapper.addEventListener("mouseleave", () => {
    // Reset to idle
    calculator.style.transition = `transform 0.6s cubic-bezier(0.25, 0.8, 0.25, 1)`;
    calculator.style.transform = `rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
  });
}

/* ===== Ripple Animation on buttons ===== */
function triggerRipple(btn, clientX, clientY){
  const rect = btn.getBoundingClientRect();
  const x = clientX - rect.left;
  const y = clientY - rect.top;
  btn.style.setProperty('--ripple-x', x + 'px');
  btn.style.setProperty('--ripple-y', y + 'px');
  
  btn.classList.remove('ripple');
  // force reflow
  btn.offsetWidth;
  btn.classList.add('ripple');
  
  setTimeout(()=> btn.classList.remove('ripple'), 600);
}

/* ===== Button Listeners ===== */
buttons.forEach(button => {
  // accessibility
  const txt = button.textContent.trim();
  const labelMap = {
    'AC': 'All Clear', 'DEL': 'Delete', '%': 'Percent', '/': 'Divide',
    '*': 'Multiply', '-': 'Minus', '+': 'Plus', '=': 'Equals', '.': 'Decimal point'
  };
  button.setAttribute('aria-label', labelMap[txt] || txt);

  button.addEventListener('mousedown', (ev) => {
    triggerRipple(button, ev.clientX, ev.clientY);
  });

  button.addEventListener("click", (e) => {
    const value = e.target.textContent.trim();

    if (value === "=") {
      if (!string) return;
      try {
        string = eval(string).toString();
        updateDisplay(string);
        
        output.classList.add('pulse-output');
        setTimeout(()=> output.classList.remove('pulse-output'), 500);
      } catch (err) {
        updateDisplay("Error");
        string = "";
      }
    }
    else if (value === "AC") {
      string = "";
      updateDisplay("");
    }
    else if (value === "DEL") {
      if (string === "Error") string = "";
      else string = string.toString().slice(0, -1);
      updateDisplay(string);
    }
    else {
      if (string === "Error") string = "";
      appendValue(value);
    }
  });
});

/* ===== Keyboard Support ===== */
document.addEventListener('keydown', (e) => {
  const key = e.key;
  let btnText = null;
  
  if ((/^[0-9]$/).test(key) || ['+','-','*','/','%','.'].includes(key)){
    appendValue(key);
    btnText = key === '*' ? '*' : key; // normal key mapping
  }
  else if (key === 'Enter' || key === '='){
    e.preventDefault(); // prevent form submit / button click focus jump
    const eqBtn = buttons.find(b => b.textContent.trim() === '=');
    if (eqBtn) eqBtn.click();
    btnText = '=';
  }
  else if (key === 'Backspace'){
    const delBtn = buttons.find(b => b.textContent.trim() === 'DEL');
    if (delBtn) delBtn.click();
    btnText = 'DEL';
  }
  else if (key === 'Escape'){
    const acBtn = buttons.find(b => b.textContent.trim() === 'AC');
    if (acBtn) acBtn.click();
    btnText = 'AC';
  }

  // Visual simulation of click for hotkeys
  if (btnText) {
    const btn = buttons.find(b => b.textContent.trim() === btnText);
    if (btn) {
      btn.classList.add('keyboard-press');
      setTimeout(()=> btn.classList.remove('keyboard-press'), 150);
    }
  }
});

/* Initialize */
document.addEventListener('DOMContentLoaded', initThemeToggle);
