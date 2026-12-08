/* People For Animals Gurugram — Firebase Realtime DB Sync & Media Utilities */

let cloudSyncConnected = false;

    function updateSyncStatus(connected, label) {
      cloudSyncConnected = connected;
      const el = document.getElementById('adminSyncStatusLabel');
      if (el) el.textContent = label;
    }

    function applyRemoteData(remote) {
      if (!remote || typeof remote !== 'object') return;
      if (remote.admin_security && typeof remote.admin_security === 'object') {
        const sec = remote.admin_security;
        if (sec.passwordHash) state.adminAuth.passwordHash = sec.passwordHash;
        if (typeof sec.recoveryEmail === 'string') state.adminAuth.recoveryEmail = sec.recoveryEmail;
        if (typeof sec.recoveryPhone === 'string') state.adminAuth.recoveryPhone = sec.recoveryPhone;
        if (typeof sec.emailjsServiceId === 'string') state.adminAuth.emailjsServiceId = sec.emailjsServiceId;
        if (typeof sec.emailjsTemplateId === 'string') state.adminAuth.emailjsTemplateId = sec.emailjsTemplateId;
        if (typeof sec.emailjsPublicKey === 'string') state.adminAuth.emailjsPublicKey = sec.emailjsPublicKey;
        if (typeof sec.otpHash === 'string') state.adminAuth.otpHash = sec.otpHash;
        if (typeof sec.otpExpiresAt === 'number') state.adminAuth.otpExpiresAt = sec.otpExpiresAt;
      }
      if (remote.payment_config && typeof remote.payment_config === 'object') {
        if (remote.payment_config.milaapUrl && remote.payment_config.milaapUrl !== 'https://milaap.org/') state.paymentConfig.milaapUrl = remote.payment_config.milaapUrl;
        if (remote.payment_config.note) state.paymentConfig.note = remote.payment_config.note;
        if (typeof remote.payment_config.showOptionalQrs === 'boolean') state.paymentConfig.showOptionalQrs = remote.payment_config.showOptionalQrs;
        if (Array.isArray(remote.payment_config.qrs) && remote.payment_config.qrs.length > 0) {
          state.paymentConfig.qrs = remote.payment_config.qrs;
        }
      }
      if (Array.isArray(remote.custom_residents)) {
        state.residents = remote.custom_residents.concat(JSON.parse(JSON.stringify(PFA_RESIDENTS)));
      }
      if (Array.isArray(remote.adoptions)) {
        state.sponsorships = remote.adoptions;
      }
      if (Array.isArray(remote.inquiries)) {
        state.inquiries = remote.inquiries;
      }
      if (remote.milaap_stats && typeof remote.milaap_stats === 'object') {
        const rm = remote.milaap_stats;
        if (typeof rm.raised === 'number' && rm.raised > 0) state.milaapStats.raised = rm.raised;
        if (typeof rm.goal === 'number' && rm.goal > 0) state.milaapStats.goal = rm.goal;
        if (typeof rm.supporterCount === 'number' && rm.supporterCount > 0) state.milaapStats.supporterCount = rm.supporterCount;
        if (Array.isArray(rm.supporters) && rm.supporters.length > 0) state.milaapStats.supporters = rm.supporters;
        if (typeof rm.lastSyncedAt === 'number' && rm.lastSyncedAt > 0) state.milaapStats.lastSyncedAt = rm.lastSyncedAt;
      }
    }

    async function syncFromServer() {
      try {
        const res = await fetch(DEFAULT_CLOUD_SYNC_URL, { method: 'GET', cache: 'no-store' });
        if (!res.ok) return false;
        const remote = await res.json();
        updateSyncStatus(true, 'Firebase Synced ✓');
        if (remote && typeof remote === 'object') {
          applyRemoteData(remote);
          updateCounters();
          renderSpeciesPills();
          renderResidentsGrid();
          renderFundingProgressAndDonors();
          if (state.activeTab === 'sponsorships') renderMySponsorships();
          if (state.activeTab === 'admin' && state.adminAuth.unlocked) renderAdminPanel();
        }
        return true;
      } catch (e) {
        updateSyncStatus(false, 'Offline / Preview');
        return false;
      }
    }

    async function syncToServer() {
      const payload = {
        payment_config: state.paymentConfig,
        admin_security: {
          passwordHash: state.adminAuth.passwordHash,
          recoveryEmail: state.adminAuth.recoveryEmail || '',
          recoveryPhone: state.adminAuth.recoveryPhone || '',
          emailjsServiceId: state.adminAuth.emailjsServiceId || '',
          emailjsTemplateId: state.adminAuth.emailjsTemplateId || '',
          emailjsPublicKey: state.adminAuth.emailjsPublicKey || '',
          otpHash: state.adminAuth.otpHash || '',
          otpExpiresAt: state.adminAuth.otpExpiresAt || 0
        },
        custom_residents: state.residents.filter(r => r.isCustom),
        adoptions: state.sponsorships,
        inquiries: state.inquiries,
        milaap_stats: state.milaapStats
      };
      try {
        const res = await fetch(DEFAULT_CLOUD_SYNC_URL, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          updateSyncStatus(true, 'Firebase Synced ✓');
          return true;
        }
      } catch (e) {}
      return false;
    }

    function loadLocalCache() {
      try {
        const raw = localStorage.getItem('pfa_gurugram_v11_clean');
        if (raw) applyRemoteData(JSON.parse(raw));
      } catch (e) {}
    }

    function saveState() {
      syncToServer();
      try {
        localStorage.setItem('pfa_gurugram_v11_clean', JSON.stringify({
          payment_config: state.paymentConfig,
          admin_security: {
          passwordHash: state.adminAuth.passwordHash,
          recoveryEmail: state.adminAuth.recoveryEmail || '',
          recoveryPhone: state.adminAuth.recoveryPhone || '',
          emailjsServiceId: state.adminAuth.emailjsServiceId || '',
          emailjsTemplateId: state.adminAuth.emailjsTemplateId || '',
          emailjsPublicKey: state.adminAuth.emailjsPublicKey || '',
          otpHash: state.adminAuth.otpHash || '',
          otpExpiresAt: state.adminAuth.otpExpiresAt || 0
        },
          custom_residents: state.residents.filter(r => r.isCustom),
          adoptions: state.sponsorships
        }));
      } catch (e) {}
    }


    const MILAAP_SYNC_INTERVAL_MS = 5 * 60 * 60 * 1000; // 5 hours
    let milaapAutoSyncTimer = null;

    async function syncMilaapStats(forceNow) {
      const last = Number(state.milaapStats.lastSyncedAt || 0);
      const due = forceNow || (Date.now() - last >= MILAAP_SYNC_INTERVAL_MS);
      if (!due) {
        renderFundingProgressAndDonors();
        return false;
      }
      const statusEl = document.getElementById('milaapSyncStatusText');
      if (statusEl) statusEl.textContent = 'Milaap Sync: Checking...';
      try {
        const milaapUrl = state.paymentConfig.milaapUrl || 'https://m-lp.co/peoplefo-81?utm_medium=campaign_page_share&utm_source=copy';
        const fnEndpoint = '/.netlify/functions/milaap-sync?url=' + encodeURIComponent(milaapUrl);
        const res = await fetch(fnEndpoint, { method: 'GET', cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data && data.ok) {
            if (data.raised > 0) state.milaapStats.raised = data.raised;
            if (data.goal > 0) state.milaapStats.goal = data.goal;
            if (data.supporterCount > 0) state.milaapStats.supporterCount = data.supporterCount;
            if (Array.isArray(data.supporters) && data.supporters.length > 0) {
              state.milaapStats.supporters = data.supporters;
            }
            state.milaapStats.lastSyncedAt = Date.now();
            await syncToServer();
            renderFundingProgressAndDonors();
            if (forceNow) showPfaToast('Synced latest Milaap campaign figures!', '🔄');
            return true;
          }
        }
      } catch (e) {
        // Netlify function unavailable in local/Canvas preview; use Firebase cached Milaap stats
      }
      renderFundingProgressAndDonors();
      if (forceNow) showPfaToast('Checked Milaap sync (you can also update figures manually below).', 'ℹ️');
      return false;
    }

    function startMilaapFiveHourScheduler() {
      if (milaapAutoSyncTimer) clearInterval(milaapAutoSyncTimer);
      milaapAutoSyncTimer = setInterval(() => {
        syncMilaapStats(true);
      }, MILAAP_SYNC_INTERVAL_MS);
    }

    function getResident(id) {
      return state.residents.find(r => r.id === id) || state.residents[0];
    }

    function isSponsored(id) {
      return state.sponsorships.some(s => s.residentId === id);
    }

    function compressImageFile(file, maxW, maxH, quality, callback) {
      const reader = new FileReader();
      reader.onload = function (ev) {
        const img = new Image();
        img.onload = function () {
          let w = img.width;
          let h = img.height;
          if (w > maxW || h > maxH) {
            const ratio = Math.min(maxW / w, maxH / h);
            w = Math.round(w * ratio);
            h = Math.round(h * ratio);
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          callback(canvas.toDataURL('image/jpeg', quality));
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    }
