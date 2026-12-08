/* People For Animals Gurugram — UI Rendering, Sponsorship Modal & Certificate */


    let donorMarqueePaused = false;

    function toggleDonorMarquee() {
      donorMarqueePaused = !donorMarqueePaused;
      const track = document.getElementById('donorMarqueeTrack');
      const btn = document.getElementById('toggleMarqueeBtn');
      if (track) track.classList.toggle('is-paused', donorMarqueePaused);
      if (btn) btn.textContent = donorMarqueePaused ? '▶ Resume Scroll' : '⏸ Pause Scroll';
    }

    function renderFundingProgressAndDonors() {
      const webTotal = state.sponsorships.reduce((sum, x) => sum + Number(x.amount || 0), 0);
      const webCount = state.sponsorships.length;
      const milaapRaised = Number(state.milaapStats.raised || 0);
      const milaapSupporters = Number(state.milaapStats.supporterCount || 0);
      const monthlyCareNeed = state.residents.reduce((sum, r) => sum + Number(r.monthlyAmount || 3000), 0);
      const goalTotal = Math.max(Number(state.milaapStats.goal || 100000), monthlyCareNeed);

      const combinedRaised = webTotal + milaapRaised;
      const combinedSupporters = webCount + milaapSupporters;
      const pct = goalTotal > 0 ? Math.min(100, Math.round((combinedRaised / goalTotal) * 100)) : 0;
      const remaining = Math.max(0, goalTotal - combinedRaised);

      const pctEl = document.getElementById('fundingPctText');
      const curEl = document.getElementById('fundingCurrentTotal');
      const goalEl = document.getElementById('fundingGoalTotal');
      const supEl = document.getElementById('fundingSupporterCount');
      const remEl = document.getElementById('fundingRemainingText');
      const barEl = document.getElementById('fundingLinearBar');
      const ringEl = document.getElementById('fundingDonutCircle');

      if (pctEl) pctEl.textContent = pct + '%';
      if (curEl) curEl.textContent = 'Rs ' + combinedRaised.toLocaleString('en-IN');
      if (goalEl) goalEl.textContent = 'Rs ' + goalTotal.toLocaleString('en-IN');
      if (supEl) supEl.textContent = combinedSupporters.toLocaleString('en-IN');
      if (remEl) {
        remEl.textContent = remaining > 0
          ? 'Rs ' + remaining.toLocaleString('en-IN') + ' remaining to reach goal'
          : '🎉 Target reached! Extra funds support ongoing medical care.';
      }
      if (barEl) barEl.style.width = pct + '%';
      if (ringEl) {
        const circumference = 314.16;
        ringEl.style.strokeDashoffset = String(circumference - (circumference * pct) / 100);
      }

      const bWebAmt = document.getElementById('breakdownWebsiteAmt');
      const bWebCnt = document.getElementById('breakdownWebsiteCount');
      const bMilAmt = document.getElementById('breakdownMilaapAmt');
      const bMilCnt = document.getElementById('breakdownMilaapCount');
      const bNeed = document.getElementById('breakdownMonthlyNeed');
      if (bWebAmt) bWebAmt.textContent = 'Rs ' + webTotal.toLocaleString('en-IN');
      if (bWebCnt) bWebCnt.textContent = webCount + (webCount === 1 ? ' virtual parent' : ' virtual parents');
      if (bMilAmt) bMilAmt.textContent = 'Rs ' + milaapRaised.toLocaleString('en-IN');
      if (bMilCnt) bMilCnt.textContent = milaapSupporters + ' Milaap supporters';
      if (bNeed) bNeed.textContent = 'Rs ' + monthlyCareNeed.toLocaleString('en-IN') + '/mo';

      const syncTextEl = document.getElementById('milaapSyncStatusText');
      const nextTextEl = document.getElementById('milaapNextSyncText');
      const lastTs = Number(state.milaapStats.lastSyncedAt || 0);
      if (syncTextEl) {
        syncTextEl.textContent = lastTs
          ? 'Last Milaap Sync: ' + new Date(lastTs).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
          : 'Live Firebase + Milaap Sync Active';
      }
      if (nextTextEl) {
        if (lastTs) {
          const minsLeft = Math.max(1, Math.round((lastTs + MILAAP_SYNC_INTERVAL_MS - Date.now()) / 60000));
          const hrs = Math.floor(minsLeft / 60);
          const mins = minsLeft % 60;
          nextTextEl.textContent = 'Next auto-query in ' + hrs + 'h ' + mins + 'm (every 5h)';
        } else {
          nextTextEl.textContent = 'Queries Milaap automatically every 5 hours';
        }
      }

      const combinedDonors = [];
      state.sponsorships.forEach(sp => {
        combinedDonors.push({
          name: sp.donorName || 'Kind Supporter',
          city: sp.donorCity || '',
          amount: Number(sp.amount || 0),
          animal: sp.residentName || 'PFA Resident',
          message: sp.dedication || 'Sending love and healing!',
          date: sp.date || '',
          source: 'Virtual Parent'
        });
      });
      (state.milaapStats.supporters || []).forEach(ms => {
        combinedDonors.push({
          name: ms.name || 'Milaap Supporter',
          city: ms.city || '',
          amount: Number(ms.amount || 0),
          animal: ms.animal || 'PFA Gurugram Hospital',
          message: ms.message || 'Supporting injured & needy street animals.',
          date: ms.date || '',
          source: 'Milaap'
        });
      });

      const viewport = document.getElementById('donorMarqueeViewport');
      const track = document.getElementById('donorMarqueeTrack');
      const emptyBanner = document.getElementById('donorEmptyBanner');

      if (!track || !viewport || !emptyBanner) return;
      if (combinedDonors.length === 0) {
        viewport.classList.add('hidden');
        emptyBanner.classList.remove('hidden');
        return;
      }

      viewport.classList.remove('hidden');
      emptyBanner.classList.add('hidden');

      const buildCard = (d) => `
        <div class="w-72 sm:w-80 shrink-0 bg-stone-50 rounded-2xl p-4 border border-stone-200 shadow-sm space-y-2">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <div class="font-display font-bold text-sm text-stone-900 truncate">${d.name}${d.city ? ' <span class="font-normal text-stone-500 text-xs">· ' + d.city + '</span>' : ''}</div>
              <div class="text-[11px] font-bold text-[#0b4f38] truncate">🐾 Sponsoring: ${d.animal}</div>
            </div>
            <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#0b4f38] text-xs font-extrabold shrink-0">
              Rs ${Number(d.amount).toLocaleString('en-IN')}
            </span>
          </div>
          <p class="text-xs text-stone-600 italic line-clamp-2">"${d.message}"</p>
          <div class="flex items-center justify-between text-[10px] text-stone-400 pt-1 border-t border-stone-200/70">
            <span class="font-bold ${d.source === 'Milaap' ? 'text-amber-700' : 'text-emerald-700'}">${d.source}</span>
            <span>${d.date}</span>
          </div>
        </div>
      `;

      const baseHtml = combinedDonors.map(buildCard).join('');
      const repeatCount = combinedDonors.length < 4 ? 4 : 2;
      track.innerHTML = Array(repeatCount).fill(baseHtml).join('');
    }

function updateCounters() {
      const spCount = state.sponsorships.length;
      const totalRs = state.sponsorships.reduce((sum, s) => sum + Number(s.amount || 0), 0);
      document.getElementById('badgeSponsoredCount').textContent = spCount;
      document.getElementById('mobileSponsoredCount').textContent = spCount;
      document.getElementById('homeStoryAllCount').textContent = state.residents.length;
      document.getElementById('mySanctuaryTotalRs').textContent = 'Rs ' + totalRs.toLocaleString('en-IN');
      const admRes = document.getElementById('adminTotalResidentsCount');
      const admRec = document.getElementById('adminTotalReceiptsCount');
      if (admRes) admRes.textContent = state.residents.length;
      if (admRec) admRec.textContent = state.sponsorships.length;
    }

    function switchTab(tab) {
      state.activeTab = tab;
      const tabs = ['home', 'volunteer', 'about', 'visit', 'sponsorships', 'admin'];
      tabs.forEach(t => {
        const view = document.getElementById('tabView-' + t);
        if (view) view.classList.toggle('hidden', t !== tab);
        const btn = document.getElementById('navBtn-' + t);
        if (btn) {
          btn.className = t === tab
            ? 'px-3.5 py-2 rounded-xl text-xs font-semibold transition bg-white text-emerald-950 shadow-sm flex items-center gap-1.5'
            : 'px-3.5 py-2 rounded-xl text-xs font-semibold transition text-stone-600 hover:text-stone-900 flex items-center gap-1.5';
        }
      });
      if (tab === 'home') {
        renderSpeciesPills();
        renderResidentsGrid();
      }
      if (tab === 'sponsorships') renderMySponsorships();
      if (tab === 'admin') renderAdminPanel();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function toggleMobileNav(force) {
      const el = document.getElementById('mobileNavDrawer');
      if (typeof force === 'boolean') el.classList.toggle('hidden', !force);
      else el.classList.toggle('hidden');
    }

    function renderSpeciesPills() {
      const container = document.getElementById('speciesPillsContainer');
      if (!container) return;
      const pills = [
        { key: 'all', label: `All Animals (${state.residents.length})` },
        { key: 'DOG', label: `Dogs (${state.residents.filter(r => r.species === 'DOG').length})` },
        { key: 'CAT', label: `Cats (${state.residents.filter(r => r.species === 'CAT').length})` },
        { key: 'COW', label: `Gaushala Cows (${state.residents.filter(r => r.species === 'COW').length})` }
      ];
      if (state.residents.some(r => r.species === 'OTHER')) {
        pills.push({ key: 'OTHER', label: `Others (${state.residents.filter(r => r.species === 'OTHER').length})` });
      }
      container.innerHTML = pills.map(p => {
        const active = state.speciesFilter === p.key;
        return `<button type="button" onclick="setResidentSpecies('${p.key}')" class="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition ${active ? 'bg-[#0b4f38] text-white shadow-sm' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'}">${p.label}</button>`;
      }).join('');
    }

    function setResidentSpecies(sp) {
      state.speciesFilter = sp;
      renderSpeciesPills();
      renderResidentsGrid();
    }

    function filterResidents() {
      state.searchQuery = (document.getElementById('residentSearchInput').value || '').trim().toLowerCase();
      state.careFilter = document.getElementById('careCategorySelect').value;
      renderResidentsGrid();
    }

    function resetResidentFilters() {
      document.getElementById('residentSearchInput').value = '';
      document.getElementById('careCategorySelect').value = 'all';
      state.searchQuery = '';
      state.careFilter = 'all';
      setResidentSpecies('all');
    }

    function renderResidentsGrid() {
      const grid = document.getElementById('residentsGrid');
      const empty = document.getElementById('residentsEmptyBox');
      if (!grid) return;

      let list = state.residents.slice();
      if (state.speciesFilter !== 'all') list = list.filter(r => r.species === state.speciesFilter);
      if (state.careFilter !== 'all') list = list.filter(r => r.careCategory === state.careFilter);
      if (state.searchQuery) {
        list = list.filter(r => {
          const hay = (r.name + ' ' + r.condition + ' ' + r.rescuedFrom + ' ' + r.story).toLowerCase();
          return hay.includes(state.searchQuery);
        });
      }

      if (list.length === 0) {
        grid.innerHTML = '';
        empty.classList.remove('hidden');
        return;
      }
      empty.classList.add('hidden');

      grid.innerHTML = list.map(r => {
        const sponsored = isSponsored(r.id);
        return `
          <article class="bg-white rounded-2xl p-5 border border-stone-200 shadow-sm card-hover flex flex-col justify-between space-y-4">
            <div class="space-y-4">
              <div class="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
                <div class="sm:col-span-5 aspect-[3/4] rounded-xl overflow-hidden bg-stone-100">
                  <img src="${r.image}" alt="${r.name}" class="w-full h-full object-cover max-w-full" />
                </div>
                <div class="sm:col-span-7 space-y-2">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <h3 class="font-display font-extrabold text-2xl text-stone-900">${r.name} <span class="text-xs font-semibold text-stone-500">(${r.gender})</span></h3>
                    <span class="text-xs font-bold ${sponsored ? 'text-emerald-700' : 'text-amber-600'}">
                      ${sponsored ? '★ Sponsored by You' : 'Waiting for a Sponsor'}
                    </span>
                  </div>

                  <div class="inline-block px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-xs font-bold text-amber-950">
                    ${r.condition}
                  </div>
                  <p class="text-xs text-stone-600"><strong>Rescued from:</strong> ${r.rescuedFrom}</p>

                  <div class="bg-emerald-50/90 border border-emerald-200 rounded-xl p-3 space-y-1">
                    <div class="text-[11px] font-bold text-stone-700">Sponsorship Details:</div>
                    <div class="font-display font-extrabold text-xs sm:text-sm text-[#0b4f38]">
                      Rs ${Number(r.dailyAmount).toLocaleString('en-IN')}/day &nbsp;|&nbsp; Rs ${Number(r.monthlyAmount).toLocaleString('en-IN')}/month
                    </div>
                    <div class="text-[11px] text-stone-600 leading-snug">${r.breakdown}</div>
                  </div>
                </div>
              </div>

              <div class="pt-1 border-t border-stone-100">
                <div class="text-xs font-bold text-stone-900 mb-1">${r.name}'s Story:</div>
                <p class="text-xs sm:text-sm text-stone-600 leading-relaxed">${r.story}</p>
              </div>
            </div>

            <div class="pt-1">
              <button
                type="button"
                onclick="openSponsorModal('${r.id}')"
                class="w-full py-3 px-4 rounded-xl bg-[#0b4f38] hover:bg-emerald-900 text-white font-bold text-xs sm:text-sm shadow-sm transition text-center"
              >
                💛 Be ${r.name}'s Virtual Parent
              </button>
            </div>
          </article>
        `;
      }).join('');
    }

    /* ==================== SPONSORSHIP MODAL ==================== */
    function openSponsorModal(id) {
      const r = getResident(id);
      document.getElementById('sponsorResidentId').value = r.id;
      document.getElementById('sponsorModalTitle').textContent = "Be " + r.name + "'s Virtual Parent";
      document.getElementById('sponsorResidentSummary').innerHTML =
        `<strong>${r.name} (${r.gender})</strong> · ${r.condition}<br/>Rescued from: ${r.rescuedFrom}`;

      const plans = [
        { amount: r.dailyAmount, label: '1-Day Care', desc: 'Daily meals & care' },
        { amount: r.monthlyAmount, label: 'Monthly Sponsorship', desc: 'Full monthly care ★' },
        { amount: r.annualAmount, label: 'Annual Sponsorship', desc: 'Full year of continued care' }
      ];

      state.selectedPlanAmount = r.monthlyAmount;
      state.selectedPlanLabel = 'Monthly Sponsorship';

      document.getElementById('sponsorPlanButtons').innerHTML = plans.map((p, idx) => `
        <button
          type="button"
          onclick="selectSponsorPlan(${p.amount}, '${p.label}', this)"
          class="plan-choice-btn p-3 rounded-2xl border-2 text-left transition ${idx === 1 ? 'border-[#0b4f38] bg-emerald-50' : 'border-stone-200 hover:border-emerald-500'}"
        >
          <div class="font-display font-extrabold text-base text-stone-900">Rs ${Number(p.amount).toLocaleString('en-IN')}</div>
          <div class="text-xs font-bold text-[#0b4f38]">${p.label}</div>
          <div class="text-[11px] text-stone-500 mt-0.5">${p.desc}</div>
        </button>
      `).join('');

      syncModalPaymentUI();
      const mh = document.getElementById('milaapReturnHint'); if (mh) mh.classList.add('hidden');
      document.getElementById('virtualSponsorModal').classList.remove('hidden');
      syncFromServer().then(ok => { if (ok) syncModalPaymentUI(); });
    }

    function selectSponsorPlan(amount, label, btnEl) {
      state.selectedPlanAmount = amount;
      state.selectedPlanLabel = label;
      document.querySelectorAll('.plan-choice-btn').forEach(b => {
        b.className = 'plan-choice-btn p-3 rounded-2xl border-2 border-stone-200 text-left transition hover:border-emerald-500';
      });
      if (btnEl) btnEl.className = 'plan-choice-btn p-3 rounded-2xl border-2 border-[#0b4f38] bg-emerald-50 text-left transition';
      syncModalPaymentUI();
    }

    function selectModalQr(qrId) {
      state.selectedModalQrId = qrId;
      syncModalPaymentUI();
    }

    function syncModalPaymentUI() {
      document.getElementById('sponsorPayAmountBadge').textContent = 'Rs ' + Number(state.selectedPlanAmount).toLocaleString('en-IN');
      document.getElementById('modalPaymentNoteText').textContent = state.paymentConfig.note;
      document.getElementById('modalMilaapPayLink').href = state.paymentConfig.milaapUrl || 'https://m-lp.co/peoplefo-81?utm_medium=campaign_page_share&utm_source=copy';

      const qrSection = document.getElementById('modalOptionalQrSection');
      const uploadedQrs = (state.paymentConfig.qrs || []).filter(q => q.imageDataUrl);
      if (state.paymentConfig.showOptionalQrs && uploadedQrs.length > 0) {
        qrSection.classList.remove('hidden');
        const activeQr = uploadedQrs.find(q => q.id === state.selectedModalQrId) || uploadedQrs[0];
        state.selectedModalQrId = activeQr.id;
        document.getElementById('modalQrSelectorTabs').innerHTML = uploadedQrs.map(q => `
          <button type="button" onclick="selectModalQr('${q.id}')" class="px-3 py-1.5 rounded-lg text-xs font-bold border ${q.id === activeQr.id ? 'bg-[#0b4f38] text-white border-[#0b4f38]' : 'bg-white text-stone-700 border-stone-300'}">${q.label}</button>
        `).join('');
        document.getElementById('modalSelectedQrImg').src = activeQr.imageDataUrl;
      } else {
        qrSection.classList.add('hidden');
      }
    }

    function openMilaapPaymentTab(event) {
      event.preventDefault();
      const targetUrl = state.paymentConfig.milaapUrl || 'https://m-lp.co/peoplefo-81?utm_medium=campaign_page_share&utm_source=copy';
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
      const hint = document.getElementById('milaapReturnHint');
      if (hint) hint.classList.remove('hidden');
      showPfaToast('Opened Milaap in a new tab. Return here after paying to attach your receipt!', '💚');
    }

    function closeSponsorModal() {
      document.getElementById('virtualSponsorModal').classList.add('hidden');
    }

    function handleSponsorReceiptUpload(event) {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      const previewBox = document.getElementById('sponsorReceiptPreviewBox');
      const previewImg = document.getElementById('sponsorReceiptPreviewImg');
      const pdfIcon = document.getElementById('sponsorReceiptPdfIcon');
      const nameEl = document.getElementById('sponsorReceiptFileName');

      if (file.type === 'application/pdf') {
        if (file.size > 1500000) {
          showPfaToast('PDF receipt is too large (max 1.5 MB). Please attach a screenshot or smaller PDF.', '⚠️');
          event.target.value = '';
          return;
        }
        const reader = new FileReader();
        reader.onload = function (ev) {
          state.pendingSponsorReceipt = { fileName: file.name, mimeType: 'application/pdf', dataUrl: ev.target.result };
          nameEl.textContent = file.name;
          previewImg.classList.add('hidden');
          pdfIcon.classList.remove('hidden');
          previewBox.classList.remove('hidden');
          showPfaToast('PDF payment receipt attached!', '📎');
        };
        reader.readAsDataURL(file);
      } else {
        compressImageFile(file, 720, 960, 0.72, (dataUrl) => {
          state.pendingSponsorReceipt = { fileName: file.name.replace(/\.[^.]+$/, '') + '.jpg', mimeType: 'image/jpeg', dataUrl: dataUrl };
          nameEl.textContent = file.name;
          previewImg.src = dataUrl;
          previewImg.classList.remove('hidden');
          pdfIcon.classList.add('hidden');
          previewBox.classList.remove('hidden');
          showPfaToast('Payment receipt screenshot attached!', '📎');
        });
      }
    }

    function submitVirtualSponsorship(event) {
      event.preventDefault();
      if (!state.pendingSponsorReceipt || !state.pendingSponsorReceipt.dataUrl) {
        showPfaToast('Please attach your payment receipt before confirming.', '⚠️');
        return;
      }
      const r = getResident(document.getElementById('sponsorResidentId').value);
      const rec = {
        id: 'SP-' + Date.now().toString().slice(-6),
        residentId: r.id,
        residentName: r.name,
        residentCondition: r.condition,
        residentImage: r.image,
        donorName: document.getElementById('sponsorDonorName').value.trim(),
        donorCity: document.getElementById('sponsorDonorCity').value.trim(),
        donorEmail: document.getElementById('sponsorDonorEmail').value.trim(),
        donorPhone: (document.getElementById('sponsorDonorPhone').value || '').trim() || 'Not provided',
        dedication: (document.getElementById('sponsorDedication').value || '').trim() || 'Sending love, healing, and warm meals!',
        planLabel: state.selectedPlanLabel,
        amount: state.selectedPlanAmount,
        receiptFile: state.pendingSponsorReceipt,
        date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
      };

      state.sponsorships.unshift(rec);
      state.pendingSponsorReceipt = null;
      saveState();

      document.getElementById('virtualSponsorForm').reset();
      document.getElementById('sponsorReceiptPreviewBox').classList.add('hidden');
      closeSponsorModal();
      updateCounters();
      renderResidentsGrid();
      renderFundingProgressAndDonors();
      switchTab('sponsorships');
      showHeartfeltThankYou(rec);
      showPfaToast('Thank you for becoming ' + r.name + "'s Virtual Parent!", '💛');
    }

    function showHeartfeltThankYou(rec) {
      const wrap = document.getElementById('thankYouMessageWrapper');
      const box = document.getElementById('thankYouMessageBox');
      wrap.classList.remove('hidden');
      box.innerHTML = `
        <div class="relative p-2 sm:p-5 space-y-5">
          <!-- Top Emblem & Organization Header -->
          <div class="flex flex-col items-center space-y-2">
            <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0b4f38] text-amber-300 text-[11px] font-extrabold uppercase tracking-[0.2em] shadow-sm">
              <span>🐾</span>
              <span>People For Animals Gurugram</span>
              <span>🐾</span>
            </div>
            <div class="text-[11px] font-semibold uppercase tracking-widest text-stone-500">
              Charitable Animal Hospital &amp; Gaushala
            </div>
          </div>

          <!-- Ornate Certificate Title -->
          <div class="space-y-1.5">
            <h3 class="font-serif-cert font-bold text-3xl sm:text-4xl text-stone-900 tracking-tight">
              Certificate of Virtual Parenting
            </h3>
            <div class="cert-gold-divider max-w-sm mx-auto"></div>
            <p class="text-xs uppercase tracking-[0.18em] text-amber-800 font-bold pt-1">
              Presented with Deepest Gratitude To
            </p>
          </div>

          <!-- Donor Name Spotlight -->
          <div class="space-y-1">
            <div class="font-serif-cert italic font-bold text-3xl sm:text-4xl text-[#0b4f38]">
              ${rec.donorName}
            </div>
            <div class="text-xs font-semibold text-stone-500">${rec.donorCity}</div>
          </div>

          <!-- Animal Portrait + Heartfelt Message -->
          <div class="max-w-2xl mx-auto flex flex-col sm:flex-row items-center gap-5 bg-white/85 backdrop-blur-sm rounded-2xl p-4 sm:p-5 border border-amber-200/90 shadow-sm text-left">
            <div class="relative shrink-0">
              <div class="w-24 h-24 sm:w-28 sm:h-28 rounded-full p-1 bg-gradient-to-tr from-amber-500 via-emerald-600 to-amber-400 shadow-md">
                <img src="${rec.residentImage}" alt="${rec.residentName}" class="w-full h-full rounded-full object-cover border-2 border-white" />
              </div>
              <span class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-0.5 rounded-full bg-amber-500 text-stone-950 text-[10px] font-extrabold shadow">
                ★ Virtual Parent
              </span>
            </div>
            <div class="space-y-2 text-center sm:text-left">
              <p class="text-xs sm:text-sm text-stone-700 leading-relaxed">
                You have done something truly beautiful today. By becoming <strong class="text-[#0b4f38]">${rec.residentName}'s Virtual Parent</strong> (<strong>${rec.planLabel} · Rs ${Number(rec.amount).toLocaleString('en-IN')}</strong>), you have given hope, healing, and continued care to a precious life in need.
              </p>
              <div class="bg-amber-50/80 border-l-4 border-amber-500 px-3 py-2 rounded-r-xl text-xs italic text-stone-700">
                "${rec.dedication}"
              </div>
            </div>
          </div>

          <!-- Certificate Footer & Seal -->
          <div class="max-w-xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4 items-center pt-4 border-t border-amber-200/80 text-xs text-stone-600">
            <div>
              <div class="text-[10px] uppercase tracking-wider text-stone-400 font-bold">Date of Sponsorship</div>
              <div class="font-bold text-stone-900 mt-0.5">${rec.date}</div>
            </div>
            <div class="flex flex-col items-center">
              <div class="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-stone-950 font-extrabold text-[10px] flex items-center justify-center shadow-inner border-2 border-amber-200">
                PFA<br/>SEAL
              </div>
            </div>
            <div>
              <div class="text-[10px] uppercase tracking-wider text-stone-400 font-bold">With Warmest Thanks</div>
              <div class="font-serif-cert italic font-bold text-sm text-[#0b4f38] mt-0.5">People For Animals Gurugram</div>
            </div>
          </div>

          <div class="text-[11px] text-stone-500 pt-1">
            Official 80G tax receipt is sent directly by Milaap · Updates on ${rec.residentName} will be shared at <strong>${rec.donorEmail}</strong>.
          </div>

          <div class="no-print pt-2">
            <button type="button" onclick="window.print()" class="px-5 py-2.5 rounded-xl bg-[#0b4f38] hover:bg-emerald-900 text-white text-xs font-bold shadow-sm transition">
              🖨️ Print / Save Certificate as PDF
            </button>
          </div>
        </div>
      `;
    }

    function renderMySponsorships() {
      const list = document.getElementById('mySponsorshipsList');
      const empty = document.getElementById('mySponsorshipsEmpty');
      if (state.sponsorships.length === 0) {
        list.innerHTML = '';
        empty.classList.remove('hidden');
        return;
      }
      empty.classList.add('hidden');
      list.innerHTML = state.sponsorships.map(s => `
        <div class="bg-white rounded-3xl p-5 border border-stone-200 shadow-sm flex flex-col sm:flex-row gap-5 items-start sm:items-center">
          <img src="${s.residentImage}" alt="${s.residentName}" class="w-full sm:w-32 h-36 rounded-2xl object-cover max-w-full" />
          <div class="flex-1 space-y-1.5">
            <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#0b4f38] text-xs font-bold">${s.planLabel} · Rs ${Number(s.amount).toLocaleString('en-IN')}</span>
            <h3 class="font-display font-extrabold text-xl text-stone-900">${s.residentName}'s Virtual Parent</h3>
            <p class="text-xs text-stone-600"><strong>${s.donorName}</strong> (${s.donorCity}) · ${s.date}</p>
            <p class="text-xs italic text-stone-500 bg-stone-50 p-2 rounded-xl border border-stone-100">"${s.dedication}"</p>
            <button type="button" onclick="viewThankYouById('${s.id}')" class="px-3.5 py-1.5 rounded-xl bg-[#0b4f38] hover:bg-emerald-900 text-white text-xs font-bold">
              💛 View Thank-You Message
            </button>
          </div>
        </div>
      `).join('');
    }

    function viewThankYouById(id) {
      const rec = state.sponsorships.find(s => s.id === id);
      if (rec) showHeartfeltThankYou(rec);
    }
