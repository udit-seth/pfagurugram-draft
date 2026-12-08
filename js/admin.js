/* People For Animals Gurugram — Admin Portal, Receipts, Callbacks & Excel Exports */

/* ==================== ADMIN AUTH & PORTAL ==================== */
    function simpleFallbackHash(str) {
      let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
      for (let i = 0; i < str.length; i++) {
        const ch = str.charCodeAt(i);
        h1 = Math.imul(h1 ^ ch, 2654435761);
        h2 = Math.imul(h2 ^ ch, 1597334677);
      }
      h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
      h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
      return 'fb_' + (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
    }

    async function hashAdminPassword(plain) {
      if (window.crypto && window.crypto.subtle && window.TextEncoder) {
        try {
          const data = new TextEncoder().encode('pfa_salt_' + plain);
          const buf = await window.crypto.subtle.digest('SHA-256', data);
          return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
        } catch (e) {
          return simpleFallbackHash('pfa_salt_' + plain);
        }
      }
      return simpleFallbackHash('pfa_salt_' + plain);
    }

    async function handleAdminPasswordSubmit(event) {
      event.preventDefault();
      const inputPwd = document.getElementById('adminLoginPassword').value;
      const errBox = document.getElementById('adminLoginError');
      errBox.classList.add('hidden');

      await syncFromServer();
      if (!state.adminAuth.passwordHash) {
        state.adminAuth.passwordHash = await hashAdminPassword('pfa@sadhrana2026');
        saveState();
      }
      const enteredHash = await hashAdminPassword(inputPwd);
      if (enteredHash !== state.adminAuth.passwordHash) {
        errBox.textContent = 'Incorrect admin password. Please try again.';
        errBox.classList.remove('hidden');
        return;
      }
      document.getElementById('adminLoginPassword').value = '';
      state.adminAuth.unlocked = true;
      renderAdminPanel();
      showPfaToast('Admin Portal unlocked!', '🔓');
    }


    /* ==================== FORGOT PASSWORD & 5-MINUTE OTP RESET ==================== */
    let otpCountdownInterval = null;
    let selectedRecoveryChannel = 'phone';

    function maskEmail(email) {
      if (!email || !email.includes('@')) return '';
      const parts = email.split('@');
      return parts[0].slice(0, 2) + '***@' + parts[1];
    }

    function maskPhone(phone) {
      if (!phone) return '';
      const clean = phone.trim();
      return clean.length > 4 ? clean.slice(0, 4) + '*****' + clean.slice(-3) : '***';
    }

    function generateSixDigitOtp() {
      if (window.crypto && window.crypto.getRandomValues) {
        const arr = new Uint32Array(1);
        window.crypto.getRandomValues(arr);
        return String(100000 + (arr[0] % 900000));
      }
      return String(Math.floor(100000 + Math.random() * 900000));
    }

    async function openForgotPasswordView() {
      await syncFromServer();
      document.getElementById('adminPasswordForm').classList.add('hidden');
      document.getElementById('adminForgotPasswordBox').classList.remove('hidden');
      document.getElementById('forgotStep1Request').classList.remove('hidden');
      document.getElementById('forgotStep1BackWrap').classList.remove('hidden');
      document.getElementById('forgotStep2Verify').classList.add('hidden');
      document.getElementById('forgotRequestError').classList.add('hidden');

      const optsBox = document.getElementById('recoveryChannelOptions');
      const hasEmail = Boolean((state.adminAuth.recoveryEmail || '').trim());
      const hasPhone = Boolean((state.adminAuth.recoveryPhone || '').trim());

      if (!hasEmail && !hasPhone) {
        optsBox.innerHTML = '<div class="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 font-semibold">No recovery email or phone is configured yet. Sign in with the default password and set one under Admin Security Settings.</div>';
        document.getElementById('sendRecoveryOtpBtn').disabled = true;
        return;
      }
      document.getElementById('sendRecoveryOtpBtn').disabled = false;
      selectedRecoveryChannel = hasEmail ? 'email' : 'phone';

      let html = '';
      if (hasEmail) {
        html += `<label class="flex items-center gap-3 p-3 rounded-xl border border-stone-200 bg-stone-50 cursor-pointer hover:border-emerald-600">
          <input type="radio" name="recChannel" value="email" ${selectedRecoveryChannel === 'email' ? 'checked' : ''} onchange="selectRecoveryChannel('email')" class="accent-[#0b4f38]" />
          <div><div class="font-bold text-stone-900">✉️ Send OTP to Recovery Email</div><div class="text-[11px] text-stone-500">${maskEmail(state.adminAuth.recoveryEmail)}</div></div>
        </label>`;
      }
      if (hasPhone) {
        html += `<label class="flex items-center gap-3 p-3 rounded-xl border border-stone-200 bg-stone-50 cursor-pointer hover:border-emerald-600">
          <input type="radio" name="recChannel" value="phone" ${selectedRecoveryChannel === 'phone' ? 'checked' : ''} onchange="selectRecoveryChannel('phone')" class="accent-[#0b4f38]" />
          <div><div class="font-bold text-stone-900">📱 Send OTP to Recovery Phone / WhatsApp</div><div class="text-[11px] text-stone-500">${maskPhone(state.adminAuth.recoveryPhone)}</div></div>
        </label>`;
      }
      optsBox.innerHTML = html;
    }

    function selectRecoveryChannel(ch) {
      selectedRecoveryChannel = ch;
    }

    function backToAdminLogin() {
      if (otpCountdownInterval) { clearInterval(otpCountdownInterval); otpCountdownInterval = null; }
      document.getElementById('adminForgotPasswordBox').classList.add('hidden');
      document.getElementById('adminPasswordForm').classList.remove('hidden');
    }

    function startOtpCountdown(expiresAt) {
      if (otpCountdownInterval) clearInterval(otpCountdownInterval);
      const timerEl = document.getElementById('otpCountdownTimer');
      const submitBtn = document.getElementById('confirmOtpResetBtn');
      const updateTick = () => {
        const remaining = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
        const mins = String(Math.floor(remaining / 60)).padStart(2, '0');
        const secs = String(remaining % 60).padStart(2, '0');
        if (timerEl) {
          timerEl.textContent = remaining > 0 ? mins + ':' + secs : 'EXPIRED (Resend OTP)';
          timerEl.className = remaining > 0 ? 'font-mono font-extrabold text-[#0b4f38]' : 'font-mono font-extrabold text-red-600';
        }
        if (submitBtn) submitBtn.disabled = remaining === 0;
        if (remaining === 0 && otpCountdownInterval) {
          clearInterval(otpCountdownInterval);
          otpCountdownInterval = null;
        }
      };
      updateTick();
      otpCountdownInterval = setInterval(updateTick, 1000);
    }

    async function sendAdminRecoveryOtp() {
      const errBox = document.getElementById('forgotRequestError');
      errBox.classList.add('hidden');

      const otp = generateSixDigitOtp();
      const expiresAt = Date.now() + 5 * 60 * 1000; // Strictly 5 minutes
      state.adminAuth.otpHash = await hashAdminPassword('otp_' + otp);
      state.adminAuth.otpExpiresAt = expiresAt;
      await syncToServer();

      document.getElementById('forgotStep1Request').classList.add('hidden');
      document.getElementById('forgotStep1BackWrap').classList.add('hidden');
      document.getElementById('forgotStep2Verify').classList.remove('hidden');
      document.getElementById('forgotVerifyError').classList.add('hidden');

      const noticeEl = document.getElementById('otpDeliveryNotice');
      let deliveredViaApi = false;

      // Attempt automated EmailJS dispatch if configured and Email channel chosen
      if (
        selectedRecoveryChannel === 'email' &&
        state.adminAuth.emailjsServiceId &&
        state.adminAuth.emailjsTemplateId &&
        state.adminAuth.emailjsPublicKey
      ) {
        try {
          const emailRes = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              service_id: state.adminAuth.emailjsServiceId,
              template_id: state.adminAuth.emailjsTemplateId,
              user_id: state.adminAuth.emailjsPublicKey,
              template_params: {
                to_email: state.adminAuth.recoveryEmail,
                otp_code: otp,
                valid_minutes: '5'
              }
            })
          });
          if (emailRes.ok) deliveredViaApi = true;
        } catch (e) {}
      }

      if (deliveredViaApi) {
        noticeEl.innerHTML = `<div class="font-bold">✅ OTP emailed to ${maskEmail(state.adminAuth.recoveryEmail)}</div><p class="text-[11px]">Check your inbox (valid for 5 minutes).</p>`;
      } else if (selectedRecoveryChannel === 'phone') {
        const cleanPhone = (state.adminAuth.recoveryPhone || '').replace(/[^0-9]/g, '');
        const waText = encodeURIComponent('PFA Gurugram Admin Password Reset OTP: ' + otp + ' (Valid for 5 minutes)');
        noticeEl.innerHTML = `<div class="font-bold">📱 OTP Generated for ${maskPhone(state.adminAuth.recoveryPhone)}</div>
          <div class="text-[11px]">Your 5-minute OTP: <strong class="font-mono text-sm text-[#0b4f38]">${otp}</strong></div>
          <a href="https://wa.me/${cleanPhone}?text=${waText}" target="_blank" rel="noopener noreferrer" class="inline-block mt-1 px-3 py-1 rounded-lg bg-[#0b4f38] text-white font-bold text-[11px]">Send OTP to WhatsApp ↗</a>`;
      } else {
        const mailSub = encodeURIComponent('PFA Gurugram Admin Password Reset OTP');
        const mailBody = encodeURIComponent('Your 6-digit Admin OTP is: ' + otp + ' (valid for 5 minutes).');
        noticeEl.innerHTML = `<div class="font-bold">✉️ OTP Generated for ${maskEmail(state.adminAuth.recoveryEmail)}</div>
          <div class="text-[11px]">Your 5-minute OTP: <strong class="font-mono text-sm text-[#0b4f38]">${otp}</strong></div>
          <a href="mailto:${encodeURIComponent(state.adminAuth.recoveryEmail)}?subject=${mailSub}&body=${mailBody}" class="inline-block mt-1 px-3 py-1 rounded-lg bg-[#0b4f38] text-white font-bold text-[11px]">Open Email Client ↗</a>`;
      }

      startOtpCountdown(expiresAt);
      document.getElementById('forgotOtpInput').value = '';
      document.getElementById('forgotOtpInput').focus();
      showPfaToast('6-digit OTP generated (valid for 5 minutes)!', '🔑');
    }

    async function verifyOtpAndResetPassword(event) {
      event.preventDefault();
      const errBox = document.getElementById('forgotVerifyError');
      errBox.classList.add('hidden');

      await syncFromServer();

      if (!state.adminAuth.otpHash || !state.adminAuth.otpExpiresAt || Date.now() > state.adminAuth.otpExpiresAt) {
        errBox.textContent = 'This OTP has expired (5-minute limit). Please click Resend OTP to get a new code.';
        errBox.classList.remove('hidden');
        return;
      }

      const enteredOtp = (document.getElementById('forgotOtpInput').value || '').trim();
      const newPwd = document.getElementById('forgotNewPwdInput').value;
      const confirmPwd = document.getElementById('forgotConfirmPwdInput').value;

      if (newPwd !== confirmPwd) {
        errBox.textContent = 'New password and confirmation do not match.';
        errBox.classList.remove('hidden');
        return;
      }

      const enteredHash = await hashAdminPassword('otp_' + enteredOtp);
      if (enteredHash !== state.adminAuth.otpHash) {
        errBox.textContent = 'Invalid 6-digit OTP. Please check the code and try again.';
        errBox.classList.remove('hidden');
        return;
      }

      // Valid OTP -> update password globally, clear OTP, and unlock Admin Portal
      if (otpCountdownInterval) { clearInterval(otpCountdownInterval); otpCountdownInterval = null; }
      state.adminAuth.passwordHash = await hashAdminPassword(newPwd);
      state.adminAuth.otpHash = '';
      state.adminAuth.otpExpiresAt = 0;
      state.adminAuth.unlocked = true;
      await syncToServer();

      document.getElementById('forgotStep2Verify').reset();
      backToAdminLogin();
      renderAdminPanel();
      showPfaToast('Password reset successfully! Admin Portal unlocked.', '🔓');
    }

    function saveAdminRecoverySettings(event) {
      event.preventDefault();
      state.adminAuth.recoveryEmail = (document.getElementById('admRecoveryEmail').value || '').trim();
      state.adminAuth.recoveryPhone = (document.getElementById('admRecoveryPhone').value || '').trim();
      state.adminAuth.emailjsServiceId = (document.getElementById('admEmailjsService').value || '').trim();
      state.adminAuth.emailjsTemplateId = (document.getElementById('admEmailjsTemplate').value || '').trim();
      state.adminAuth.emailjsPublicKey = (document.getElementById('admEmailjsPublicKey').value || '').trim();
      saveState();
      showPfaToast('Admin recovery email/phone saved globally via Firebase!', '✅');
    }

    function lockAdminPortal() {
      state.adminAuth.unlocked = false;
      renderAdminPanel();
      showPfaToast('Admin Portal locked.', '🔒');
    }

    async function changeAdminPassword(event) {
      event.preventDefault();
      const cur = document.getElementById('secCurrentPwd').value;
      const next = document.getElementById('secNewPwd').value;
      const curHash = await hashAdminPassword(cur);
      if (curHash !== state.adminAuth.passwordHash) {
        showPfaToast('Current password is incorrect.', '⚠️');
        return;
      }
      state.adminAuth.passwordHash = await hashAdminPassword(next);
      saveState();
      document.getElementById('secCurrentPwd').value = '';
      document.getElementById('secNewPwd').value = '';
      showPfaToast('Admin password updated globally via Firebase!', '🔐');
    }

    function handleAdminAnimalPhotoUpload(event) {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      compressImageFile(file, 450, 600, 0.72, (dataUrl) => {
        state.pendingAdminAnimalImage = dataUrl;
        document.getElementById('admPhotoPreviewImg').src = dataUrl;
        document.getElementById('admPhotoPreviewBox').classList.remove('hidden');
        showPfaToast('Animal photo ready!', '📸');
      });
    }

    function submitAdminNewAnimal(event) {
      event.preventDefault();
      const name = document.getElementById('admName').value.trim();
      const species = document.getElementById('admSpecies').value;
      const fallbackMap = {
        DOG: 'assets/images/shakti.jpg',
        CAT: 'assets/images/kaju.jpg',
        COW: 'assets/images/nandini.jpg',
        OTHER: 'assets/images/campus-gaushala.jpg'
      };
      const newRes = {
        id: 'custom-' + Date.now(),
        name: name,
        gender: document.getElementById('admGender').value,
        species: species,
        condition: document.getElementById('admCondition').value.trim(),
        rescuedFrom: document.getElementById('admRescuedFrom').value.trim(),
        careCategory: document.getElementById('admCareCategory').value,
        dailyAmount: Number(document.getElementById('admDailyAmt').value || 300),
        monthlyAmount: Number(document.getElementById('admMonthlyAmt').value || 3000),
        annualAmount: Number(document.getElementById('admAnnualAmt').value || 36000),
        breakdown: document.getElementById('admBreakdown').value.trim(),
        image: state.pendingAdminAnimalImage || fallbackMap[species] || fallbackMap.DOG,
        story: document.getElementById('admStory').value.trim(),
        isCustom: true
      };
      state.residents.unshift(newRes);
      state.pendingAdminAnimalImage = '';
      saveState();
      document.getElementById('adminAddAnimalForm').reset();
      document.getElementById('admPhotoPreviewBox').classList.add('hidden');
      updateCounters();
      renderSpeciesPills();
      renderResidentsGrid();
      renderAdminPanel();
      showPfaToast(name + ' added & synced globally!', '🐾');
    }

    function removeCustomResident(id) {
      state.residents = state.residents.filter(r => r.id !== id);
      saveState();
      updateCounters();
      renderSpeciesPills();
      renderResidentsGrid();
      renderAdminPanel();
      showPfaToast('Removed animal from directory.', '🗑️');
    }

    
    function saveAdminMilaapStats(event) {
      event.preventDefault();
      state.milaapStats.raised = Number(document.getElementById('admMilaapRaised').value || 0);
      state.milaapStats.goal = Number(document.getElementById('admMilaapGoal').value || 100000);
      state.milaapStats.supporterCount = Number(document.getElementById('admMilaapSupporters').value || 0);
      state.milaapStats.lastSyncedAt = Date.now();
      saveState();
      renderFundingProgressAndDonors();
      showPfaToast('Milaap campaign figures saved & synced globally!', '📊');
    }

function saveAdminPaymentSettings(event) {
      event.preventDefault();
      state.paymentConfig.milaapUrl = document.getElementById('admMilaapUrl').value.trim();
      state.paymentConfig.note = document.getElementById('admPaymentNote').value.trim();
      saveState();
      showPfaToast('Milaap payment link saved & synced globally!', '✅');
    }

    function toggleOptionalQrDisplay() {
      state.paymentConfig.showOptionalQrs = !state.paymentConfig.showOptionalQrs;
      saveState();
      renderAdminPanel();
      showPfaToast(state.paymentConfig.showOptionalQrs ? 'Optional QRs enabled in sponsorship modal.' : 'Switched to Milaap Link only.', '⚙️');
    }

    function uploadQrSlot(qrId, event) {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      compressImageFile(file, 420, 420, 0.84, (dataUrl) => {
        const q = state.paymentConfig.qrs.find(x => x.id === qrId);
        if (q) {
          q.imageDataUrl = dataUrl;
          saveState();
          renderAdminQrList();
      renderAdminCallbacksList();
          showPfaToast(q.label + ' uploaded & synced globally!', '📲');
        }
      });
    }

    function renderAdminQrList() {
      const box = document.getElementById('adminQrListContainer');
      if (!box) return;
      box.innerHTML = state.paymentConfig.qrs.map(q => `
        <div class="p-3 rounded-xl bg-stone-50 border border-stone-200 flex items-center gap-3">
          ${q.imageDataUrl
            ? `<img src="${q.imageDataUrl}" alt="${q.label}" class="w-12 h-12 rounded-lg object-contain bg-white border p-1 shrink-0" />`
            : `<div class="w-12 h-12 rounded-lg bg-white border border-dashed border-stone-300 flex items-center justify-center text-[10px] text-stone-400 shrink-0">No QR</div>`}
          <div class="flex-1 min-w-0">
            <div class="text-xs font-bold text-stone-800">${q.label} (Optional)</div>
            <input type="file" accept="image/*" onchange="uploadQrSlot('${q.id}', event)" class="w-full text-[11px] mt-1 file:mr-2 file:py-1 file:px-2 file:rounded-lg file:border-0 file:bg-[#0b4f38] file:text-white file:text-[10px] file:font-bold" />
          </div>
        </div>
      `).join('');
    }

    function downloadSponsorReceipt(recId) {
      const s = state.sponsorships.find(x => x.id === recId);
      if (!s || !s.receiptFile || !s.receiptFile.dataUrl) return;
      const a = document.createElement('a');
      a.href = s.receiptFile.dataUrl;
      const ext = s.receiptFile.mimeType === 'application/pdf' ? '.pdf' : '.jpg';
      a.download = 'Receipt_' + s.id + '_' + (s.donorName || 'sponsor').replace(/[^a-zA-Z0-9_-]/g, '_') + ext;
      document.body.appendChild(a);
      a.click();
      a.remove();
      showPfaToast('Downloading receipt for ' + s.donorName + '...', '⬇');
    }

    function openReceiptViewer(recId) {
      const s = state.sponsorships.find(x => x.id === recId);
      if (!s || !s.receiptFile || !s.receiptFile.dataUrl) return;
      document.getElementById('receiptViewerTitle').textContent = 'Payment Receipt · ' + s.donorName;
      document.getElementById('receiptViewerMeta').innerHTML =
        `<strong>Sponsor:</strong> ${s.donorName} (${s.donorCity}) · ${s.donorEmail} · ${s.donorPhone}<br/><strong>Companion:</strong> ${s.residentName} · <strong>Plan:</strong> ${s.planLabel} (Rs ${Number(s.amount).toLocaleString('en-IN')}) · ${s.date}`;
      const imgEl = document.getElementById('receiptViewerImg');
      const pdfNote = document.getElementById('receiptViewerPdfNote');
      if (s.receiptFile.mimeType === 'application/pdf') {
        imgEl.classList.add('hidden');
        pdfNote.classList.remove('hidden');
      } else {
        imgEl.src = s.receiptFile.dataUrl;
        imgEl.classList.remove('hidden');
        pdfNote.classList.add('hidden');
      }
      document.getElementById('receiptViewerDownloadBtn').onclick = () => downloadSponsorReceipt(recId);
      document.getElementById('receiptViewerModal').classList.remove('hidden');
    }

    function closeReceiptViewerModal() {
      document.getElementById('receiptViewerModal').classList.add('hidden');
    }

    function exportSponsorsExcel() {
      const rows = state.sponsorships.map(s => ({
        'Date': s.date || '',
        'Sponsor Name': s.donorName || '',
        'City': s.donorCity || '',
        'Email': s.donorEmail || '',
        'Phone (Optional)': s.donorPhone || '',
        'Animal Sponsored': s.residentName || '',
        'Plan': s.planLabel || '',
        'Amount (Rs)': s.amount || 0,
        'Blessing / Message': s.dedication || '',
        'Receipt Attached': (s.receiptFile && s.receiptFile.fileName) ? s.receiptFile.fileName : 'No'
      }));
      if (rows.length === 0) {
        showPfaToast('No sponsorships to export yet.', 'ℹ️');
        return;
      }
      if (typeof XLSX !== 'undefined' && XLSX.utils) {
        const ws = XLSX.utils.json_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Sponsors');
        XLSX.writeFile(wb, 'pfa_gurugram_sponsors.xlsx');
        showPfaToast('Downloaded pfa_gurugram_sponsors.xlsx!', '📊');
        return;
      }
      const headers = Object.keys(rows[0]);
      const csv = [headers.join(','), ...rows.map(r => headers.map(h => '"' + String(r[h]).replace(/"/g, '""') + '"').join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'pfa_gurugram_sponsors.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    }

    function renderAdminPanel() {
      const gate = document.getElementById('adminLoginGate');
      const dash = document.getElementById('adminDashboardContent');
      gate.classList.toggle('hidden', state.adminAuth.unlocked);
      dash.classList.toggle('hidden', !state.adminAuth.unlocked);
      if (!state.adminAuth.unlocked) return;

      document.getElementById('admMilaapUrl').value = state.paymentConfig.milaapUrl || '';
      const mr = document.getElementById('admMilaapRaised');
      const mg = document.getElementById('admMilaapGoal');
      const ms = document.getElementById('admMilaapSupporters');
      if (mr) mr.value = state.milaapStats.raised || 0;
      if (mg) mg.value = state.milaapStats.goal || 100000;
      if (ms) ms.value = state.milaapStats.supporterCount || 0;
      const recEmailEl = document.getElementById('admRecoveryEmail');
      const recPhoneEl = document.getElementById('admRecoveryPhone');
      if (recEmailEl) recEmailEl.value = state.adminAuth.recoveryEmail || '';
      if (recPhoneEl) recPhoneEl.value = state.adminAuth.recoveryPhone || '';
      const ejsS = document.getElementById('admEmailjsService');
      const ejsT = document.getElementById('admEmailjsTemplate');
      const ejsP = document.getElementById('admEmailjsPublicKey');
      if (ejsS) ejsS.value = state.adminAuth.emailjsServiceId || '';
      if (ejsT) ejsT.value = state.adminAuth.emailjsTemplateId || '';
      if (ejsP) ejsP.value = state.adminAuth.emailjsPublicKey || '';
      document.getElementById('admPaymentNote').value = state.paymentConfig.note || '';
      const qrToggleBtn = document.getElementById('toggleOptionalQrBtn');
      if (qrToggleBtn) {
        qrToggleBtn.textContent = state.paymentConfig.showOptionalQrs ? 'On (Showing QRs)' : 'Off (Milaap Only)';
        qrToggleBtn.className = state.paymentConfig.showOptionalQrs
          ? 'px-3 py-1 rounded-lg bg-[#0b4f38] text-white text-xs font-bold'
          : 'px-3 py-1 rounded-lg bg-stone-200 text-stone-800 text-xs font-bold';
      }
      renderAdminQrList();

      const customBox = document.getElementById('adminCustomAnimalsList');
      const customOnes = state.residents.filter(r => r.isCustom);
      customBox.innerHTML = customOnes.length === 0
        ? '<div class="text-xs text-stone-500 text-center py-3">No custom animals added yet.</div>'
        : customOnes.map(r => `
            <div class="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-stone-50 border border-stone-200">
              <div class="flex items-center gap-2.5 min-w-0">
                <img src="${r.image}" alt="${r.name}" class="w-10 h-11 rounded-lg object-cover shrink-0" />
                <div class="min-w-0">
                  <div class="font-bold text-xs text-stone-900 truncate">${r.name} (${r.gender})</div>
                  <div class="text-[11px] text-stone-500 truncate">${r.condition}</div>
                </div>
              </div>
              <button type="button" onclick="removeCustomResident('${r.id}')" class="px-2.5 py-1 rounded-lg bg-red-50 text-red-700 text-xs font-bold">Remove</button>
            </div>
          `).join('');

      const recBox = document.getElementById('adminReceiptsContainer');
      recBox.innerHTML = state.sponsorships.length === 0
        ? '<div class="col-span-full text-xs text-stone-500 text-center py-6">No sponsorships or payment receipts logged yet.</div>'
        : state.sponsorships.map(s => {
            const hasFile = s.receiptFile && s.receiptFile.dataUrl;
            const isPdf = hasFile && s.receiptFile.mimeType === 'application/pdf';
            return `
              <div class="p-4 rounded-2xl bg-stone-50 border border-stone-200 flex gap-3.5 items-start">
                <div class="shrink-0">
                  ${hasFile
                    ? (isPdf
                        ? '<div class="w-16 h-20 rounded-xl bg-red-100 text-red-700 font-extrabold text-xs flex items-center justify-center border border-red-200">PDF</div>'
                        : `<img src="${s.receiptFile.dataUrl}" alt="Receipt" class="w-16 h-20 rounded-xl object-cover border border-stone-300 bg-white" />`)
                    : '<div class="w-16 h-20 rounded-xl bg-stone-200 text-stone-500 text-[10px] flex items-center justify-center">No File</div>'}
                </div>
                <div class="flex-1 min-w-0 space-y-1">
                  <div class="flex flex-wrap items-center justify-between gap-1">
                    <span class="font-bold text-xs sm:text-sm text-stone-900 truncate">${s.donorName} (${s.donorCity})</span>
                    <span class="px-2 py-0.5 rounded-full bg-emerald-100 text-[#0b4f38] text-[11px] font-bold">Rs ${Number(s.amount).toLocaleString('en-IN')}</span>
                  </div>
                  <div class="text-xs font-semibold text-[#0b4f38]">${s.residentName} · ${s.planLabel}</div>
                  <div class="text-[11px] text-stone-600 truncate">✉️ ${s.donorEmail} · 📞 ${s.donorPhone}</div>
                  <div class="text-[11px] text-stone-500">${s.date}</div>
                  <div class="flex flex-wrap gap-2 pt-1.5">
                    ${hasFile ? `<button type="button" onclick="openReceiptViewer('${s.id}')" class="px-3 py-1 rounded-lg bg-white hover:bg-stone-100 border border-stone-300 text-[11px] font-bold text-stone-800">👁️ View</button>
                    <button type="button" onclick="downloadSponsorReceipt('${s.id}')" class="px-3 py-1 rounded-lg bg-[#0b4f38] hover:bg-emerald-900 text-white text-[11px] font-bold">⬇ Download</button>` : ''}
                    <button type="button" onclick="deleteSingleReceipt('${s.id}')" class="px-3 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-[11px] font-bold">🗑️ Delete</button>
                  </div>
                </div>
              </div>
            `;
          }).join('');
    }


    function submitCallbackForm(event) {
      event.preventDefault();
      const entry = {
        id: 'CB-' + Date.now().toString().slice(-6),
        name: document.getElementById('cbName').value.trim(),
        phone: document.getElementById('cbPhone').value.trim(),
        email: document.getElementById('cbEmail').value.trim(),
        city: (document.getElementById('cbCity').value || '').trim() || 'Gurugram',
        notes: (document.getElementById('cbNotes').value || '').trim() || 'Requested contact from PFA Gurugram.',
        status: 'Pending',
        date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
      };
      state.inquiries.unshift(entry);
      saveState();
      document.getElementById('visitCallbackForm').reset();
      const banner = document.getElementById('cbConfirmBanner');
      if (banner) {
        banner.textContent = '✅ Thank you, ' + entry.name + '! Your contact details have been saved privately for our team.';
        banner.classList.remove('hidden');
      }
      if (state.adminAuth.unlocked) renderAdminCallbacksList();
      showPfaToast('Contact details submitted!', '✅');
    }

    function toggleCallbackStatus(cbId) {
      const item = state.inquiries.find(x => x.id === cbId);
      if (!item) return;
      item.status = item.status === 'Contacted ✓' ? 'Pending' : 'Contacted ✓';
      saveState();
      renderAdminCallbacksList();
    }

    function renderAdminCallbacksList() {
      const box = document.getElementById('adminCallbacksContainer');
      if (!box) return;
      if (state.inquiries.length === 0) {
        box.innerHTML = '<div class="col-span-full text-xs text-stone-500 text-center py-6">No callback requests yet.</div>';
        return;
      }
      box.innerHTML = state.inquiries.map(c => `
        <div class="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <span class="font-bold text-xs sm:text-sm text-stone-900">${c.name} (${c.city})</span>
            <span class="px-2 py-0.5 rounded-full ${c.status === 'Contacted ✓' ? 'bg-stone-200 text-stone-700' : 'bg-emerald-100 text-[#0b4f38]'} text-[11px] font-bold">${c.status}</span>
          </div>
          <div class="text-xs text-stone-700">📞 <strong>${c.phone}</strong> · ✉️ ${c.email}</div>
          <p class="text-xs text-stone-500 italic">"${c.notes}"</p>
          <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span class="text-[11px] text-stone-400">${c.date} · ${c.id}</span>
            <div class="flex items-center gap-1.5">
              <button type="button" onclick="toggleCallbackStatus('${c.id}')" class="px-3 py-1 rounded-lg bg-white hover:bg-emerald-50 border border-stone-300 text-[11px] font-bold text-stone-700">
                ${c.status === 'Contacted ✓' ? 'Mark Pending' : 'Mark Contacted ✓'}
              </button>
              <button type="button" onclick="deleteSingleCallback('${c.id}')" class="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-[11px] font-bold">
                🗑️ Delete
              </button>
            </div>
          </div>
        </div>
      `).join('');
    }

    function exportCallbacksExcel() {
      if (state.inquiries.length === 0) {
        showPfaToast('No callback requests to export yet.', 'ℹ️');
        return;
      }
      const rows = state.inquiries.map(c => ({
        'Reference ID': c.id || '',
        'Date': c.date || '',
        'Full Name': c.name || '',
        'Phone': c.phone || '',
        'Email': c.email || '',
        'City': c.city || '',
        'Message': c.notes || '',
        'Status': c.status || ''
      }));
      if (typeof XLSX !== 'undefined' && XLSX.utils) {
        const ws = XLSX.utils.json_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Callbacks');
        XLSX.writeFile(wb, 'pfa_gurugram_callbacks.xlsx');
        showPfaToast('Downloaded pfa_gurugram_callbacks.xlsx!', '📊');
        return;
      }
      const headers = Object.keys(rows[0]);
      const csv = [headers.join(','), ...rows.map(r => headers.map(h => '"' + String(r[h]).replace(/"/g, '""') + '"').join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'pfa_gurugram_callbacks.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    }

    let pendingAdminConfirmAction = null;

    function openAdminConfirmModal(title, desc, btnLabel, actionFn) {
      pendingAdminConfirmAction = actionFn;
      document.getElementById('adminConfirmTitle').textContent = title;
      document.getElementById('adminConfirmDesc').textContent = desc;
      document.getElementById('adminConfirmProceedBtn').textContent = btnLabel || 'Confirm';
      document.getElementById('adminConfirmModal').classList.remove('hidden');
    }

    function closeAdminConfirmModal() {
      pendingAdminConfirmAction = null;
      document.getElementById('adminConfirmModal').classList.add('hidden');
    }

    async function executePendingAdminConfirm() {
      const fn = pendingAdminConfirmAction;
      closeAdminConfirmModal();
      if (typeof fn === 'function') await fn();
    }

    function confirmResetPasswordOnly() {
      openAdminConfirmModal(
        'Reset Admin Password to Default?',
        'This will reset ONLY the Admin Portal password back to "pfa@sadhrana2026" across all devices. Your animals, receipts, and callbacks will remain untouched.',
        'Reset Password',
        async () => {
          state.adminAuth.passwordHash = await hashAdminPassword('pfa@sadhrana2026');
          state.adminAuth.otpHash = '';
          state.adminAuth.otpExpiresAt = 0;
          await syncToServer();
          saveState();
          showPfaToast('Admin password reset to default (pfa@sadhrana2026) globally!', '🔄');
        }
      );
    }

    function confirmDeleteAllReceipts() {
      if (state.sponsorships.length === 0) {
        showPfaToast('No sponsorship receipts to delete.', 'ℹ️');
        return;
      }
      openAdminConfirmModal(
        'Delete All Sponsorship Receipts?',
        'This will permanently remove all ' + state.sponsorships.length + ' sponsorship & payment receipt records from the website and Firebase database.',
        'Delete All Receipts',
        async () => {
          state.sponsorships = [];
          await syncToServer();
          saveState();
          updateCounters();
          renderResidentsGrid();
          renderFundingProgressAndDonors();
          renderAdminPanel();
          showPfaToast('All sponsorship receipts deleted globally.', '🗑️');
        }
      );
    }

    function deleteSingleReceipt(recId) {
      const rec = state.sponsorships.find(x => x.id === recId);
      if (!rec) return;
      openAdminConfirmModal(
        'Delete Receipt for ' + rec.donorName + '?',
        'Remove this sponsorship record (' + rec.residentName + ' · Rs ' + Number(rec.amount).toLocaleString('en-IN') + ') from the website and database?',
        'Delete Receipt',
        async () => {
          state.sponsorships = state.sponsorships.filter(x => x.id !== recId);
          await syncToServer();
          saveState();
          updateCounters();
          renderResidentsGrid();
          renderFundingProgressAndDonors();
          renderAdminPanel();
          showPfaToast('Deleted receipt for ' + rec.donorName + '.', '🗑️');
        }
      );
    }

    function confirmDeleteAllCallbacks() {
      if (state.inquiries.length === 0) {
        showPfaToast('No callback requests to delete.', 'ℹ️');
        return;
      }
      openAdminConfirmModal(
        'Delete All Callback Requests?',
        'This will permanently remove all ' + state.inquiries.length + ' visitor callback entries from the website and Firebase database.',
        'Delete All Callbacks',
        async () => {
          state.inquiries = [];
          await syncToServer();
          saveState();
          renderAdminCallbacksList();
          showPfaToast('All visitor callback entries deleted globally.', '🗑️');
        }
      );
    }

    function deleteSingleCallback(cbId) {
      const c = state.inquiries.find(x => x.id === cbId);
      if (!c) return;
      openAdminConfirmModal(
        'Delete Callback from ' + c.name + '?',
        'Remove this visitor callback entry from the website and database?',
        'Delete Callback',
        async () => {
          state.inquiries = state.inquiries.filter(x => x.id !== cbId);
          await syncToServer();
          saveState();
          renderAdminCallbacksList();
          showPfaToast('Deleted callback entry from ' + c.name + '.', '🗑️');
        }
      );
    }

    async function wipeLegacyFirebaseNodeOnce() {
      try {
        if (localStorage.getItem('pfa_legacy_wiped_v11')) return;
        localStorage.removeItem('pfa_gurgaon_state_v2');
        localStorage.removeItem('pfa_gurugram_v10_cache');
        localStorage.removeItem('pfa_gurugram_v11_clean');
        // Delete old test database node
        await fetch(LEGACY_CLOUD_SYNC_URL, { method: 'DELETE' });
        // Ensure fresh DB node has default password hash and empty sponsorships/callbacks if empty
        const checkRes = await fetch(DEFAULT_CLOUD_SYNC_URL, { method: 'GET', cache: 'no-store' });
        const existing = checkRes.ok ? await checkRes.json() : null;
        if (!existing) {
          state.adminAuth.passwordHash = await hashAdminPassword('pfa@sadhrana2026');
          state.sponsorships = [];
          state.inquiries = [];
          await syncToServer();
        }
        localStorage.setItem('pfa_legacy_wiped_v11', '1');
      } catch (e) {}
    }

    let toastTimer = null;
    function showPfaToast(msg, icon) {
      const el = document.getElementById('pfaToast');
      document.getElementById('pfaToastText').textContent = msg;
      document.getElementById('pfaToastIcon').textContent = icon || '🐾';
      el.classList.remove('hidden');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.add('hidden'), 4200);
    }

    function hidePfaToast() {
      document.getElementById('pfaToast').classList.add('hidden');
    }
