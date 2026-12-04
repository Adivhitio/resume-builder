// Экспорт чистого резюме в PNG (html2canvas), копирование текста и уведомления

let toastTimer = null;

function showToast(msg, isWarn = false) {
  const el = document.getElementById('toast-box');
  if (!el) return;
  el.textContent = msg;
  el.className = `fixed bottom-5 right-5 z-50 px-5 py-3 rounded-2xl text-sm font-bold shadow-xl transition-all duration-200 ${
    isWarn ? 'bg-amber-500 text-ui-dark' : 'bg-ui-dark text-white border border-white/15'
  }`;
  el.style.opacity = '1';
  el.style.transform = 'translateY(0)';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(10px)';
  }, 2800);
}

function copyTextSafe(text, successMsg) {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text)
      .then(() => showToast(successMsg || 'Скопировано в буфер обмена'))
      .catch(() => fallbackCopyText(text, successMsg));
  } else {
    fallbackCopyText(text, successMsg);
  }
}

function fallbackCopyText(text, successMsg) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.left = '-9999px';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast(successMsg || 'Скопировано в буфер обмена');
  } catch (e) {
    showToast('Не удалось скопировать текст', true);
  }
  document.body.removeChild(ta);
}

function copyCoverLetter() {
  const text = generateCoverLetter(state.activeDiagRole);
  copyTextSafe(text, 'Сопроводительное письмо скопировано!');
}

async function exportResumePng() {
  const sheetEl = document.getElementById('resume-a4-sheet');
  if (!sheetEl) return;

  if (typeof window.html2canvas !== 'function') {
    showToast('Библиотека экспорта еще загружается, попробуйте через секунду', true);
    return;
  }

  const btn = document.getElementById('btn-export-resume-png');
  const origHtml = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i><span>Формируем PNG...</span>';
  }

  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    await new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 60)));

    const canvas = await window.html2canvas(sheetEl, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#FFFFFF',
      width: 820,
      windowWidth: 820,
      onclone: function (clonedDoc) {
        const clonedSheet = clonedDoc.getElementById('resume-a4-sheet');
        if (clonedSheet) {
          clonedSheet.classList.add('export-capture-mode');
        }
        const screen4 = clonedDoc.getElementById('screen-4');
        if (screen4) {
          screen4.style.animation = 'none';
          screen4.style.opacity = '1';
          screen4.style.transform = 'none';
        }
      }
    });

    const dir = getActiveDirection();
    const role = dir.roles[state.activeDiagRole] || dir.roles[dir.roleOrder[0]];
    const rawName = (state.resumeForm.fullName || '').trim();
    const safeName = rawName ? '_' + rawName.replace(/[^a-zA-Zа-яА-ЯёЁ0-9_-]+/g, '_') : '';
    const safeRole = role.title.replace(/[^a-zA-Zа-яА-ЯёЁ0-9_-]+/g, '_');

    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = `Резюме_${safeRole}${safeName}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Резюме успешно сохранено в PNG!');
  } catch (err) {
    console.error('PNG export error:', err);
    showToast('Не удалось сформировать PNG. Попробуйте еще раз', true);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = origHtml;
    }
  }
}
