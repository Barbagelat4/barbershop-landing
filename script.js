const navLinks = document.getElementById('navLinks');
const hamburger = document.getElementById('hamburger');
const chatWindow = document.getElementById('chatWindow');
const chatMessages = document.getElementById('chatMessages');
const chatOptions = document.getElementById('chatOptions');
const chatInput = document.getElementById('chatInput');
const chatButton = document.querySelector('.chat-bubble-btn');
const chatCloseButton = document.querySelector('.chat-close');

let chatOpen = false;
let chatStep = 'welcome';

const BOT_FLOWS = {
  welcome: {
    msg: '¡Hola! 👋 Bienvenido a *BarberKing*. Soy tu asistente virtual. ¿En qué te puedo ayudar hoy?',
    options: ['📅 Agendar una cita', '💰 Ver precios', '🛵 Pedir delivery', '📍 Ver dirección']
  },
  agendar: {
    msg: '¡Perfecto! Para agendar tu cita necesito algunos datos. ¿Qué servicio te interesa?',
    options: ['💈 Corte Clásico ($12.000)', '✂️ Fade Premium ($15.000)', '⭐ Pack Completo ($25.000)', '👴 Arreglo Barba ($7.000)']
  },
  fecha: {
    msg: '¿Para cuándo quieres tu cita? ¿Tienes alguna preferencia de horario?',
    options: ['📅 Esta semana', '📅 Próxima semana', '🕐 Mañana por la mañana', '🕑 Mañana por la tarde']
  },
  confirmar: {
    msg: '¡Excelente elección! 🎉 Para confirmar tu reserva en Google Calendar, haz clic en el botón. Te enviaremos la confirmación por WhatsApp.',
    options: ['✅ Confirmar en WhatsApp →', '↩️ Volver al inicio']
  },
  precios: {
    msg: '💈 Nuestros precios:\n\n• Corte Clásico: $12.000\n• Fade Premium: $15.000\n• Pack Completo: $25.000\n• Arreglo Barba: $7.000\n• Afeitado Navaja: $9.000\n• Corte Niños: $8.000',
    options: ['📅 Agendar ahora', '🛵 Ver delivery', '↩️ Volver']
  },
  delivery: {
    msg: '🛵 Servicio a domicilio:\n\n• Corte Clásico: $18.000\n• Fade Premium: $22.000\n• Pack Completo: $32.000\n• Corte Niños: $13.000\n\nZona extra (5–15km): +$3.000',
    options: ['📲 Pedir delivery WhatsApp', '📅 Agendar en local', '↩️ Volver']
  },
  direccion: {
    msg: '📍 Nos encuentras en:\n\n*Av. Providencia 1234, Local 5*\nSantiago, Chile\n\n🕐 Horarios:\nLun-Vie: 09:00 – 20:00\nSáb: 09:00 – 18:00\nDom: 10:00 – 15:00',
    options: ['🗺️ Abrir en Maps', '📅 Agendar cita', '↩️ Volver']
  }
};

function setAriaExpanded(value) {
  hamburger.setAttribute('aria-expanded', value);
}

function toggleMobileMenu() {
  const open = navLinks.classList.toggle('open');
  setAriaExpanded(open);
}

function closeMobileMenu() {
  if (window.innerWidth <= 900 && navLinks.classList.contains('open')) {
    navLinks.classList.remove('open');
    setAriaExpanded(false);
  }
}

function openWhatsApp(message) {
  const url = `https://wa.me/56912345678?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank', 'noopener');
}

function ensureChatOpen() {
  if (!chatOpen) {
    toggleChat();
  }
}

function toggleChat() {
  chatOpen = !chatOpen;
  chatWindow.classList.toggle('open', chatOpen);
  document.querySelector('.chat-notif').style.display = 'none';
  if (chatOpen && chatMessages.children.length === 0) {
    setTimeout(() => botSay(BOT_FLOWS.welcome.msg, BOT_FLOWS.welcome.options), 500);
  }
}

function botSay(text, options = []) {
  const message = document.createElement('div');
  message.className = 'msg bot';
  message.innerHTML = text.replace(/\*(.*?)\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
  message.innerHTML += `<div class="msg-time">${getTime()}</div>`;
  chatMessages.appendChild(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  renderOptions(options);
}

function userSay(text) {
  const message = document.createElement('div');
  message.className = 'msg user';
  message.textContent = text;
  message.innerHTML += `<div class="msg-time">${getTime()}</div>`;
  chatMessages.appendChild(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  chatOptions.innerHTML = '';
}

function renderOptions(options) {
  chatOptions.innerHTML = '';
  options.forEach(option => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chat-option-btn';
    btn.textContent = option;
    btn.addEventListener('click', () => handleOption(option));
    chatOptions.appendChild(btn);
  });
}

function handleOption(opt) {
  userSay(opt);
  const lower = opt.toLowerCase();
  setTimeout(() => {
    if (lower.includes('agendar') || lower.includes('cita')) {
      botSay(BOT_FLOWS.agendar.msg, BOT_FLOWS.agendar.options);
      chatStep = 'agendar';
    } else if (lower.includes('precio') || lower.includes('ver precios')) {
      botSay(BOT_FLOWS.precios.msg, BOT_FLOWS.precios.options);
      chatStep = 'precios';
    } else if (lower.includes('delivery') || lower.includes('domicilio')) {
      botSay(BOT_FLOWS.delivery.msg, BOT_FLOWS.delivery.options);
      chatStep = 'delivery';
    } else if (lower.includes('dirección') || lower.includes('maps') || lower.includes('ubicación')) {
      if (lower.includes('maps')) {
        window.open('https://maps.google.com/?q=Av+Providencia+1234+Santiago', '_blank', 'noopener');
        botSay('¡Te abrimos Google Maps! 🗺️ Nos vemos pronto.', ['📅 Agendar cita', '↩️ Volver al inicio']);
      } else {
        botSay(BOT_FLOWS.direccion.msg, BOT_FLOWS.direccion.options);
        chatStep = 'direccion';
      }
    } else if (lower.includes('semana') || lower.includes('mañana') || lower.includes('tarde')) {
      botSay(BOT_FLOWS.confirmar.msg, BOT_FLOWS.confirmar.options);
      chatStep = 'confirmar';
    } else if (lower.includes('confirmar') || lower.includes('whatsapp') || lower.includes('pedir delivery')) {
      const service = lower.includes('delivery') ? 'delivery' : 'cita';
      openWhatsApp(`Hola! Quiero confirmar mi ${service} en BarberKing 🎉`);
      botSay('¡Te abrimos WhatsApp! Confirma allí con el barbero. ¡Te esperamos! 💈', ['↩️ Volver al inicio']);
    } else if (lower.includes('volver') || lower.includes('inicio')) {
      botSay(BOT_FLOWS.welcome.msg, BOT_FLOWS.welcome.options);
      chatStep = 'welcome';
    } else if (lower.includes('clásico') || lower.includes('fade') || lower.includes('pack') || lower.includes('barba') || lower.includes('afeitado') || lower.includes('niños')) {
      botSay(BOT_FLOWS.fecha.msg, BOT_FLOWS.fecha.options);
      chatStep = 'fecha';
    } else {
      botSay('Entendido 👍 Para una atención más rápida, selecciona una opción o escríbenos directamente por WhatsApp.', ['📅 Agendar cita', '💰 Ver precios', '💬 Ir a WhatsApp']);
    }
  }, 700);
}

function sendMessage() {
  const value = chatInput.value.trim();
  if (!value) return;
  userSay(value);
  chatInput.value = '';
  setTimeout(() => {
    botSay('Entendido 👍 Para una atención más rápida, selecciona una opción o escríbenos directamente por WhatsApp.', ['📅 Agendar cita', '💰 Ver precios', '💬 Ir a WhatsApp']);
  }, 700);
}

function getTime() {
  return new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });
}

function drawQR() {
  const svg = document.getElementById('qrSvg');
  if (!svg) return;

  const size = 200;
  const cells = 21;
  const cell = size / cells;
  const seed = [
    '000000000000000000000',
    '011111110101011111100',
    '010000110011010000100',
    '010111110110010111100',
    '010111110100010111110',
    '010111110011010111100',
    '010000110000010000110',
    '011111110101011111100',
    '000000000000000000000',
    '010101011101101010110',
    '101010100101010101010',
    '011010110010101010010',
    '001001001001101001001',
    '000000001100010000010',
    '011111110010010000010',
    '010000110101011000100',
    '010111110000001011010',
    '010111110011010101000',
    '010000110101001110100',
    '011111110110011001110',
    '000000000101100100100'
  ];

  const background = `<rect width="200" height="200" fill="white"/>`;
  let qrHtml = background;

  function drawFinder(x, y) {
    return `
      <rect x="${x}" y="${y}" width="${7 * cell}" height="${7 * cell}" fill="#000"/>
      <rect x="${x + cell}" y="${y + cell}" width="${5 * cell}" height="${5 * cell}" fill="#fff"/>
      <rect x="${x + 2 * cell}" y="${y + 2 * cell}" width="${3 * cell}" height="${3 * cell}" fill="#000"/>
    `;
  }

  qrHtml += drawFinder(0, 0);
  qrHtml += drawFinder((cells - 7) * cell, 0);
  qrHtml += drawFinder(0, (cells - 7) * cell);

  seed.forEach((row, r) => {
    row.split('').forEach((value, c) => {
      if (value === '1') {
        qrHtml += `<rect x="${c * cell}" y="${r * cell}" width="${cell}" height="${cell}" fill="#111"/>`;
      }
    });
  });

  qrHtml += `<rect x="0" y="0" width="${7 * cell}" height="${7 * cell}" fill="none" stroke="#C9A84C" stroke-width="2"/>`;
  qrHtml += `<rect x="${(cells - 7) * cell}" y="0" width="${7 * cell}" height="${7 * cell}" fill="none" stroke="#C9A84C" stroke-width="2"/>`;
  qrHtml += `<rect x="0" y="${(cells - 7) * cell}" width="${7 * cell}" height="${7 * cell}" fill="none" stroke="#C9A84C" stroke-width="2"/>`;

  svg.innerHTML = qrHtml;
}

function initActions() {
  document.querySelectorAll('[data-action]').forEach(button => {
    button.addEventListener('click', () => {
      openAlternative(button.dataset.action);
    });
  });

  document.querySelectorAll('[data-scroll]').forEach(button => {
    button.addEventListener('click', () => {
      scrollToSection(button.dataset.scroll);
    });
  });

  document.querySelectorAll('nav a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', event => {
      event.preventDefault();
      const target = anchor.getAttribute('href').slice(1);
      scrollToSection(target);
    });
  });

  hamburger.addEventListener('click', toggleMobileMenu);
  chatButton.addEventListener('click', toggleChat);
  chatCloseButton.addEventListener('click', toggleChat);
  document.querySelector('.chat-send').addEventListener('click', sendMessage);
  chatInput.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      sendMessage();
    }
  });
}

function openAlternative(action) {
  if (action === 'agendar') {
    ensureChatOpen();
    setTimeout(() => {
      botSay(BOT_FLOWS.agendar.msg, BOT_FLOWS.agendar.options);
      chatStep = 'agendar';
    }, 300);
    return;
  }

  if (action === 'delivery') {
    openWhatsApp('Hola! Quiero pedir delivery a domicilio con BarberKing.');
    return;
  }

  if (action === 'support') {
    openWhatsApp('Hola! Necesito ayuda para agendar una cita en BarberKing.');
    return;
  }

  ensureChatOpen();
  botSay(BOT_FLOWS.welcome.msg, BOT_FLOWS.welcome.options);
  chatStep = 'welcome';
}

function scrollToSection(id) {
  const section = document.getElementById(id);
  if (!section) return;
  section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  closeMobileMenu();
}

window.addEventListener('DOMContentLoaded', () => {
  initActions();
  drawQR();
});
