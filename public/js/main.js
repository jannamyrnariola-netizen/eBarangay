// Entry point for every page. <body data-page="..."> decides which controller runs.
const controllers = {
  home: () => import('./controllers/requestController.js').then((m) => m.initHome()),
  login: () => import('./controllers/authController.js').then((m) => m.initLogin()),
  register: () => import('./controllers/authController.js').then((m) => m.initRegister()),
  'request-form': () => import('./controllers/requestController.js').then((m) => m.initRequestForm()),
  'my-requests': () => import('./controllers/requestController.js').then((m) => m.initMyRequests()),
  staff: () => import('./controllers/dashboardController.js').then((m) => m.initDashboard()),
};

controllers[document.body.dataset.page]?.();
