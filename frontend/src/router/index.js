import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

import UserLayout  from '@/layouts/UserLayout.vue'
import AdminLayout from '@/layouts/AdminLayout.vue'
import AuthLayout  from '@/layouts/AuthLayout.vue'

const routes = [
  // User portal (must be first so '/' matches HomeView)
  {
    path: '/',
    component: UserLayout,
    children: [
      { path: '',            name: 'Home',      component: () => import('@/views/user/HomeView.vue') },
      { path: 'search',      name: 'Search',    component: () => import('@/views/user/SearchView.vue') },
      { path: 'video/:id',   name: 'VideoDetail', component: () => import('@/views/user/VideoDetailView.vue') },
      { path: 'upload',      name: 'Upload',    component: () => import('@/views/user/UploadView.vue'),    meta: { requiresAuth: true } },
      { path: 'profile/:id', name: 'Profile',   component: () => import('@/views/user/ProfileView.vue') },
      { path: 'me',          name: 'MyProfile', component: () => import('@/views/user/MyProfileView.vue'), meta: { requiresAuth: true } },
      { path: 'my-videos',   name: 'MyVideos',  component: () => import('@/views/user/MyVideosView.vue'),  meta: { requiresAuth: true } },
      { path: 'favorites',   name: 'Favorites', component: () => import('@/views/user/FavoritesView.vue'), meta: { requiresAuth: true } },
    ],
  },

  // Admin portal
  {
    path: '/admin',
    component: AdminLayout,
    meta: { requiresAuth: true, requiresAdmin: true },
    children: [
      { path: '',        name: 'AdminDashboard', component: () => import('@/views/admin/DashboardView.vue') },
      { path: 'users',   name: 'AdminUsers',     component: () => import('@/views/admin/UsersView.vue') },
      { path: 'videos',  name: 'AdminVideos',    component: () => import('@/views/admin/VideosView.vue') },
    ],
  },

  // Auth (after UserLayout so '/' still hits HomeView)
  {
    path: '/',
    component: AuthLayout,
    children: [
      { path: 'login',    name: 'Login',    component: () => import('@/views/auth/LoginView.vue') },
      { path: 'register', name: 'Register', component: () => import('@/views/auth/RegisterView.vue') },
    ],
  },

  { path: '/:pathMatch(.*)*', name: 'NotFound', component: () => import('@/views/NotFoundView.vue') },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach(async (to, _from, next) => {
  const auth = useAuthStore()

  // Try to restore user session if we have a token but no user object
  if (auth.accessToken && !auth.user) {
    await auth.fetchMe()
  }

  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return next({ name: 'Login', query: { redirect: to.fullPath } })
  }
  if (to.meta.requiresAdmin && !auth.isAdmin) {
    return next({ name: 'Home' })
  }
  next()
})

export default router
