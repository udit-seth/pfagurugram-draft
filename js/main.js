/* People For Animals Gurugram — Application Entry Point */

window.addEventListener('DOMContentLoaded', () => {
      loadLocalCache();
      updateCounters();
      renderSpeciesPills();
      renderResidentsGrid();
      renderFundingProgressAndDonors();
      wipeLegacyFirebaseNodeOnce();
      syncFromServer().then(() => {
        renderFundingProgressAndDonors();
        syncMilaapStats(false);
        startMilaapFiveHourScheduler();
      });
    });
