export const EventBus = {
  emit(eventName, detail) {
    document.dispatchEvent(new CustomEvent(eventName, { detail }));
  },
  on(eventName, callback) {
    document.addEventListener(eventName, (e) => callback(e.detail));
  }
};