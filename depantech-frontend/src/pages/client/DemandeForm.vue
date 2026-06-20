<template>
  <DashboardLayout pageTitle="Nouvelle demande" :menuItems="menuItems">
    <div class="max-w-3xl mx-auto">
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <h2 class="text-2xl font-bold text-gray-800 mb-6">Publier une demande</h2>

        <form @submit.prevent="submitDemande">
          <div class="grid md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Type de demande</label>
              <select v-model="form.type" class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white">
                <option value="panne"> Panne</option>
                <option value="besoin">Besoin / Installation</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Catégorie</label>
              <select v-model="form.category_id" class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white" required>
                <option value="">Sélectionner une catégorie</option>
                <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
              </select>
            </div>
            <div class="md:col-span-2">
              <label class="block text-sm font-medium text-gray-700 mb-1">Titre</label>
              <input type="text" v-model="form.titre" class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white" placeholder="Ex: Lave-linge en panne" required />
            </div>
            <div class="md:col-span-2">
              <label class="block text-sm font-medium text-gray-700 mb-1">Description détaillée</label>
              <textarea v-model="form.description" class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white" rows="4" placeholder="Décrivez votre panne ou besoin en détail..." required></textarea>
            </div>
            <div class="md:col-span-2">
              <label class="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
              <input type="text" v-model="form.adresse" class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white" placeholder="Ex: Pikine, Dakar" required />
            </div>
            <!-- Champs cachés pour latitude/longitude -->
            <input type="hidden" v-model="form.latitude" />
            <input type="hidden" v-model="form.longitude" />
          </div>

          <div v-if="formError" class="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            <i class="fas fa-exclamation-circle mr-2"></i>
            {{ formError }}
          </div>

          <div class="flex gap-3 mt-6">
            <button type="submit" class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg transition-all flex-1" :disabled="loading">
              <i v-if="!loading" class="fas fa-paper-plane mr-2"></i>
              <i v-else class="fas fa-spinner fa-spin mr-2"></i>
              {{ loading ? 'Publication...' : 'Publier la demande' }}
            </button>
            <button type="button" @click="$router.push('/client/demandes')" class="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-2.5 rounded-lg transition-all">
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import DashboardLayout from '../../layouts/DashboardLayout.vue'
import api from '../../api/axios'

const router = useRouter()

const menuItems = [
  { path: '/client', label: 'Tableau de bord', icon: 'fa-chart-pie' },
  { path: '/client/demandes', label: 'Mes demandes', icon: 'fa-clipboard-list' },
  { path: '/client/devis', label: 'Mes devis', icon: 'fa-file-invoice-dollar' },
  { path: '/client/historique', label: 'Historique', icon: 'fa-history' },
  { path: '/client/profil', label: 'Mon profil', icon: 'fa-user' },
]

const categories = ref([])
const form = ref({
  type: 'panne',
  category_id: '',
  titre: '',
  description: '',
  adresse: '',
  latitude: 14.6937,   // Dakar par défaut
  longitude: -17.444
})
const loading = ref(false)
const formError = ref('')

const loadCategories = async () => {
  try {
    const res = await api.get('/categories')
    categories.value = res.data.data || []
  } catch (e) {
    console.error(e)
  }
}

const submitDemande = async () => {
  formError.value = ''
  loading.value = true
  try {
    await api.post('/demandes', form.value, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    router.push('/client/demandes')
  } catch (e) {
    formError.value = e.response?.data?.message || 'Erreur lors de la publication'
  } finally {
    loading.value = false
  }
}

onMounted(loadCategories)
</script>