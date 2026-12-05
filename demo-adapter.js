"use strict";
// Contract and migration notes: INTEGRATION.md.
window.bookingTransport = (() => {
  let failOnce = new URLSearchParams(location.search).get("demoFailure") === "once";
  return {
    async submit(request) {
      await new Promise(resolve => setTimeout(resolve, 450));
      if (failOnce) {
        failOnce = false;
        throw new Error("Тестовый сбой. Проверьте данные и повторите.");
      }
      return {
        ...request,
        id: "DEMO-" + crypto.randomUUID().slice(0, 8).toUpperCase(),
        createdAt: new Date().toISOString(),
        status: "new",
        source: "Демосайт · 111 Сервис"
      };
    }
  };
})();
