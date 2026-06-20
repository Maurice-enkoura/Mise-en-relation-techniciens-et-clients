<template>
  <DashboardLayout pageTitle="Gestion des catégories" :menuItems="menuItems">
    <div class="flex justify-between items-center mb-6">
      <p class="text-gray-500">Ajoutez ou supprimez des catégories pour les techniciens</p>
      <button @click="showForm = !showForm" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-all">
        <i class="fas fa-plus mr-1"></i> Nouvelle catégorie
      </button>
    </div>

    <!-- Formulaire d'ajout -->
    <div v-if="showForm" class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
      <form @submit.prevent="addCategory" class="flex gap-4">
        <input type="text" v-model="newCategoryName" class="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="Nom de la catégorie" required />
        <button type="submit" class="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition-all" :disabled="loadingAdd">
          <i v-if="loadingAdd" class="fas fa-spinner fa-spin mr-1"></i>
          Ajouter
        </button>
        <button type="button" @click="showForm = false" class="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-2 rounded-lg transition-all">
          Annuler
        </button>
      </form>
      <p v-if="addError" class="text-red-600 text-sm mt-2">{{ addError }}</p>
    </div>

    <!-- Liste des catégories -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div class="px-6 py-3 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
        <span class="text-sm font-medium text-gray-600">
          <i class="fas fa-tags mr-2"></i> {{ categories.length }} catégorie(s)
        </span>
        <button @click="loadCategories" class="text-xs text-gray-400 hover:text-gray-600">
          <i class="fas fa-sync-alt mr-1"></i> Actualiser
        </button>
      </div>

      <div v-if="loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
      </div>

      <div v-else-if="categories.length === 0" class="text-center py-12 text-gray-500">
        <i class="fas fa-inbox text-3xl text-gray-300 mb-2 block"></i>
        Aucune catégorie
      </div>

      <div v-else class="divide-y divide-gray-100">
        <div v-for="cat in categories" :key="cat.id" class="px-6 py-4 hover:bg-gray-50 transition-colors flex justify-between items-center">
          <div>
            <p class="font-medium text-gray-800">{{ cat.name }}</p>
            <p class="text-xs text-gray-400">Créée le {{ new Date(cat.created_at).toLocaleDateString('fr-FR') }}</p>
          </div>
          <button @click="deleteCategory(cat.id)" class="text-red-500 hover:text-red-700 text-sm transition-all">
            <i class="fas fa-trash mr-1"></i> Supprimer
          </button>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import DashboardLayout from '../../layouts/DashboardLayout.vue'
import { adminMenuItems } from '../../config/adminMenu.js' // ✅ Import centralisé
import api from '../../api/axios'

// ✅ Utilisation du menu complet (incluant Bannières)
const menuItems = adminMenuItems

const categories = ref([])
const loading = ref(false)
const showForm = ref(false)
const newCategoryName = ref('')
const loadingAdd = ref(false)
const addError = ref('')

const loadCategories = async () => {
  loading.value = true
  try {
    const res = await api.get('/categories')
    categories.value = res.data.data || []
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

const addCategory = async () => {
  if (!newCategoryName.value.trim()) {
    addError.value = 'Le nom est requis'
    return
  }
  addError.value = ''
  loadingAdd.value = true
  try {
    await api.post('/admin/categories', { name: newCategoryName.value.trim() }, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    newCategoryName.value = ''
    showForm.value = false
    await loadCategories()
  } catch (e) {
    addError.value = e.response?.data?.message || 'Erreur'
  } finally {
    loadingAdd.value = false
  }
}

const deleteCategory = async (id) => {
  if (!confirm('Supprimer cette catégorie ?')) return
  try {
    await api.delete(`/admin/categories/${id}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    await loadCategories()
  } catch (e) {
    alert(e.response?.data?.message || 'Erreur')
  }
}

onMounted(loadCategories)
</script>