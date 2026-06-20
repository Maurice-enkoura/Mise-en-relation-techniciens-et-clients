import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  // Page publique
  { path: '/', component: () => import('../pages/HomePage.vue') },
  { path: '/login', component: () => import('../pages/LoginPage.vue') },
  { path: '/register', component: () => import('../pages/RegisterPage.vue') },

  // ============ CLIENT ============
  { 
    path: '/client', 
    component: () => import('../pages/client/Dashboard.vue'), 
    meta: { requiresAuth: true } 
  },
  { 
    path: '/client/demandes', 
    component: () => import('../pages/client/Demandes.vue'), 
    meta: { requiresAuth: true } 
  },
  { 
    path: '/client/demandes/nouvelle', 
    component: () => import('../pages/client/DemandeForm.vue'), 
    meta: { requiresAuth: true } 
  },
  { 
    path: '/client/demandes/:id', 
    component: () => import('../pages/client/DemandeDetail.vue'), 
    meta: { requiresAuth: true } 
  },
  { 
    path: '/client/devis', 
    component: () => import('../pages/client/Devis.vue'), 
    meta: { requiresAuth: true } 
  },
  { 
    path: '/client/historique', 
    component: () => import('../pages/client/Historique.vue'), 
    meta: { requiresAuth: true } 
  },
  { 
    path: '/client/profil', 
    component: () => import('../pages/client/Profil.vue'), 
    meta: { requiresAuth: true } 
  },
  { 
    path: '/client/evaluation/:id', 
    component: () => import('../pages/client/Evaluation.vue'), 
    meta: { requiresAuth: true } 
  },

  // ============ TECHNICIEN ============
  { 
    path: '/technicien', 
    component: () => import('../pages/technicien/Dashboard.vue'), 
    meta: { requiresAuth: true } 
  },
  { 
    path: '/technicien/demandes', 
    component: () => import('../pages/technicien/Demandes.vue'), 
    meta: { requiresAuth: true } 
  },
  { 
    path: '/technicien/devis', 
    component: () => import('../pages/technicien/Devis.vue'), 
    meta: { requiresAuth: true } 
  },
  { 
    path: '/technicien/interventions', 
    component: () => import('../pages/technicien/Interventions.vue'), 
    meta: { requiresAuth: true } 
  },
  { 
    path: '/technicien/profil', 
    component: () => import('../pages/technicien/Profil.vue'), 
    meta: { requiresAuth: true } 
  },

  // ============ ADMIN ============
  { 
    path: '/admin', 
    component: () => import('../pages/admin/Dashboard.vue'), 
    meta: { requiresAuth: true } 
  },
  { 
    path: '/admin/techniciens', 
    component: () => import('../pages/admin/Techniciens.vue'), 
    meta: { requiresAuth: true } 
  },
  { 
    path: '/admin/demandes', 
    component: () => import('../pages/admin/Demandes.vue'), 
    meta: { requiresAuth: true } 
  },
  { 
    path: '/admin/users', 
    component: () => import('../pages/admin/Users.vue'), 
    meta: { requiresAuth: true } 
  },

  // Redirection 404
  { 
    path: '/:pathMatch(.*)*', 
    redirect: '/' 
  },
  { 
  path: '/admin/categories', 
  component: () => import('../pages/admin/Categories.vue'), 
  meta: { requiresAuth: true } 
},

{ 
  path: '/admin/banners', 
  component: () => import('../pages/admin/Banners.vue'), 
  meta: { requiresAuth: true } 
},

{ 
  path: '/admin/banners/create', 
  component: () => import('../pages/admin/BannerCreate.vue'), 
  meta: { requiresAuth: true } 
},
{ 
  path: '/admin/banners/edit/:id', 
  component: () => import('../pages/admin/BannerEdit.vue'), 
  meta: { requiresAuth: true } 
},
]

const router = createRouter({ 
  history: createWebHistory(), 
  routes 
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  
  // Si la route nécessite une authentification et qu'il n'y a pas de token
  if (to.meta.requiresAuth && !token) {
    return next('/login')
  }
  
  // Si l'utilisateur est connecté et va sur login/register, on le redirige
  if (token && (to.path === '/login' || to.path === '/register')) {
    // On pourrait rediriger vers son dashboard selon son rôle
    // Mais on le laisse aller sur login/register s'il le souhaite
  }
  
  next()
})





export default router