<template>
  <div class="min-h-screen bg-gray-50">
    <!-- ============ HEADER ============ -->
    <header class="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16">
          <div class="flex items-center gap-2">
            <div class="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-md">
              <i class="fas fa-tools"></i>
            </div>
            <span class="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">DepanTech</span>
          </div>
          
          <nav class="hidden md:flex items-center gap-6">
            <a href="#services" class="text-sm text-gray-600 hover:text-blue-600 font-medium transition-colors">Services</a>
            <a href="#demandes" class="text-sm text-gray-600 hover:text-blue-600 font-medium transition-colors">Demandes</a>
            <a href="#how-it-works" class="text-sm text-gray-600 hover:text-blue-600 font-medium transition-colors">Comment ça marche</a>
          </nav>

          <div class="flex gap-3">
            <router-link to="/login" class="px-5 py-2 text-sm text-gray-600 hover:text-blue-600 font-medium transition-all hover:bg-blue-50 rounded-xl">
              <i class="fas fa-sign-in-alt mr-2"></i>
              Connexion
            </router-link>
            <router-link to="/register" class="px-5 py-2 text-sm bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5">
              <i class="fas fa-user-plus mr-2"></i>
              S'inscrire
            </router-link>
          </div>
        </div>
      </div>
    </header>

    <!-- ============ BANNIÈRES (carrousel avec animations) ============ -->
    <section class="relative overflow-hidden bg-gradient-to-r from-gray-50 to-white" v-if="banners.length > 0">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
        <div class="relative rounded-2xl overflow-hidden shadow-lg bg-gray-200 h-48 md:h-64 lg:h-80">
          <!-- Transition des slides -->
          <transition-group 
            tag="div"
            class="relative w-full h-full"
            name="banner-fade"
            mode="out-in"
          >
            <div 
              v-for="(banner, index) in banners" 
              :key="banner.id"
              v-show="index === currentBannerIndex"
              class="absolute inset-0 w-full h-full"
            >
              <!-- Image -->
              <img 
                :src="getPhotoUrl(banner.image_url)" 
                :alt="banner.title"
                class="w-full h-full object-cover"
                @error="(e) => e.target.style.display = 'none'"
              />
              <!-- Overlay gradient -->
              <div class="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent"></div>
              
              <!-- Contenu -->
              <div class="absolute inset-0 flex items-center justify-start px-6 md:px-12 text-white">
                <div class="max-w-2xl animate-slide-in-left">
                  <h2 class="text-2xl md:text-4xl lg:text-5xl font-bold mb-2 drop-shadow-lg">
                    {{ banner.title }}
                  </h2>
                  <p class="text-sm md:text-base lg:text-lg text-white/90 max-w-lg drop-shadow">
                    {{ banner.description }}
                  </p>
                  <a 
                    v-if="banner.link" 
                    :href="banner.link" 
                    target="_blank"
                    @click="trackClick(banner.id)"
                    class="inline-block mt-4 bg-white text-blue-600 hover:bg-blue-50 font-medium px-6 py-2.5 rounded-xl transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1"
                  >
                    En savoir plus <i class="fas fa-arrow-right ml-2"></i>
                  </a>
                </div>
              </div>
            </div>
          </transition-group>

          <!-- Indicateurs -->
          <div class="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-30">
            <button 
              v-for="(b, i) in banners" 
              :key="i"
              @click="currentBannerIndex = i"
              class="h-2 rounded-full transition-all duration-500"
              :class="currentBannerIndex === i ? 'bg-white w-8 shadow-lg' : 'bg-white/50 w-2 hover:bg-white/80'"
            ></button>
          </div>

          <!-- Flèches de navigation -->
          <button 
            @click="prevBanner" 
            class="absolute left-3 top-1/2 -translate-y-1/2 z-20 bg-black/30 hover:bg-black/50 text-white rounded-full w-10 h-10 flex items-center justify-center transition-all backdrop-blur-sm"
          >
            <i class="fas fa-chevron-left"></i>
          </button>
          <button 
            @click="nextBanner" 
            class="absolute right-3 top-1/2 -translate-y-1/2 z-20 bg-black/30 hover:bg-black/50 text-white rounded-full w-10 h-10 flex items-center justify-center transition-all backdrop-blur-sm"
          >
            <i class="fas fa-chevron-right"></i>
          </button>
        </div>
      </div>
    </section>

    <!-- ============ HERO AVEC CARROUSEL TECHNICIENS ============ -->
    <section class="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800">
      <!-- ... (contenu inchangé) ... -->
      <div class="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -mr-48 -mt-48"></div>
      <div class="absolute bottom-0 left-0 w-64 h-64 bg-blue-400/10 rounded-full blur-2xl -ml-32 -mb-32"></div>
      
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20 relative">
        <div class="grid md:grid-cols-2 gap-12 items-center">
          <!-- Colonne gauche : Texte -->
          <div>
            <div class="inline-flex items-center gap-2 bg-white/20 text-white px-4 py-1.5 rounded-full text-sm font-medium mb-6 backdrop-blur-sm border border-white/10">
              <span class="relative flex h-2 w-2">
                <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span class="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              <span>{{ techniciensCarrousel[currentTechIndex]?.nom || 'Technicien disponible' }}</span>
            </div>
            
            <h1 class="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-4">
              Trouvez le bon technicien
              <span class="block text-blue-200">en quelques clics</span>
            </h1>
            
            <p class="text-lg text-blue-100 mb-8 max-w-lg leading-relaxed">
              Panne de frigo ? Ordinateur en rade ? Fuite d'eau ?<br />
              Publiez votre besoin et recevez des devis de techniciens qualifiés près de chez vous.
            </p>
            
            <div class="flex flex-wrap gap-4">
              <router-link to="/register" class="group bg-white text-blue-600 hover:text-blue-700 font-medium px-8 py-4 rounded-xl transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 flex items-center gap-2">
                <i class="fas fa-paper-plane group-hover:translate-x-1 transition-transform"></i>
                Publier votre besoin
              </router-link>
              <button class="border-2 border-white/30 hover:border-white text-white font-medium px-8 py-4 rounded-xl transition-all hover:bg-white/10 flex items-center gap-2">
                <i class="fas fa-play-circle"></i>
                En savoir plus
              </button>
            </div>

            <div class="flex items-center gap-6 mt-8 text-sm text-blue-200">
              <span class="flex items-center gap-2">
                <i class="fas fa-check-circle text-blue-300"></i>
                Techniciens vérifiés
              </span>
              <span class="flex items-center gap-2">
                <i class="fas fa-check-circle text-blue-300"></i>
                Devis gratuits
              </span>
              <span class="flex items-center gap-2">
                <i class="fas fa-check-circle text-blue-300"></i>
                Satisfaction garantie
              </span>
            </div>
          </div>

          <!-- Colonne droite : Carrousel Techniciens -->
          <div class="hidden md:block">
            <div class="relative bg-white/10 backdrop-blur-sm rounded-3xl p-6 border border-white/20 shadow-2xl transition-all duration-500">
              <!-- Photo du technicien -->
              <div class="relative w-full h-64 rounded-2xl overflow-hidden mb-4 bg-gradient-to-br from-blue-500 to-indigo-600">
                <img 
                  v-if="techniciensCarrousel[currentTechIndex]?.photo_url && !imageErrors[currentTechIndex]"
                  :src="getPhotoUrl(techniciensCarrousel[currentTechIndex].photo_url)" 
                  :alt="techniciensCarrousel[currentTechIndex]?.nom"
                  class="w-full h-full object-cover transition-all duration-700"
                  @error="imageErrors[currentTechIndex] = true"
                />
                <div v-if="!techniciensCarrousel[currentTechIndex]?.photo_url || imageErrors[currentTechIndex]" 
                     class="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-400 to-indigo-500">
                  <div class="w-28 h-28 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white text-5xl font-bold border-4 border-white/30">
                    {{ techniciensCarrousel[currentTechIndex]?.nom?.charAt(0) || 'T' }}
                  </div>
                </div>
                
                <!-- Badges -->
                <div class="absolute top-3 right-3 bg-green-500/90 text-white text-xs px-3 py-1.5 rounded-full backdrop-blur-sm flex items-center gap-1.5">
                  <span class="relative flex h-2 w-2">
                    <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-300 opacity-75"></span>
                    <span class="relative inline-flex rounded-full h-2 w-2 bg-green-200"></span>
                  </span>
                  Disponible
                </div>

                <div class="absolute bottom-3 left-3 bg-black/50 backdrop-blur-sm text-white px-3 py-1.5 rounded-full text-sm flex items-center gap-1.5">
                  <i class="fas fa-star text-yellow-400"></i>
                  {{ techniciensCarrousel[currentTechIndex]?.moyenne_note || '4.8' }}
                  <span class="text-white/60 text-xs">({{ techniciensCarrousel[currentTechIndex]?.nombre_avis || '0' }} avis)</span>
                </div>
              </div>

              <!-- Infos technicien -->
              <div class="flex items-center justify-between mb-3">
                <div>
                  <h3 class="text-white font-bold text-xl">{{ techniciensCarrousel[currentTechIndex]?.nom || 'Ibrahima Diallo' }}</h3>
                  <p class="text-blue-200 text-sm flex items-center gap-1">
                    <i class="fas fa-tools"></i>
                    {{ techniciensCarrousel[currentTechIndex]?.specialite || 'Électroménager' }}
                  </p>
                </div>
                <div class="text-right">
                  <p class="text-blue-200 text-sm flex items-center gap-1">
                    <i class="fas fa-map-pin"></i>
                    {{ techniciensCarrousel[currentTechIndex]?.localisation || 'Dakar, Sénégal' }}
                  </p>
                  <p class="text-blue-200 text-sm flex items-center gap-1 justify-end">
                    <i class="fas fa-clock"></i>
                    Intervention <span class="text-white font-semibold">24h</span>
                  </p>
                </div>
              </div>

              <!-- Miniatures -->
              <div class="flex items-center gap-2 mt-4 pt-4 border-t border-white/10">
                <p class="text-blue-200 text-xs font-medium mr-2">Autres techniciens :</p>
                <div class="flex -space-x-2">
                  <div 
                    v-for="(tech, index) in techniciensCarrousel" 
                    :key="tech.id"
                    @click="currentTechIndex = index"
                    class="w-10 h-10 rounded-full border-2 cursor-pointer transition-all hover:scale-110 hover:z-10 overflow-hidden"
                    :class="currentTechIndex === index ? 'border-white shadow-lg scale-110 z-10' : 'border-white/30 hover:border-white/60'"
                  >
                    <img 
                      v-if="tech.photo_url" 
                      :src="getPhotoUrl(tech.photo_url)" 
                      :alt="tech.nom"
                      class="w-full h-full object-cover"
                      @error="(e) => { e.target.style.display = 'none'; }"
                    />
                    <div v-if="!tech.photo_url" class="w-full h-full bg-blue-400/30 flex items-center justify-center text-white text-xs font-bold">
                      {{ tech.nom?.charAt(0) || 'T' }}
                    </div>
                  </div>
                </div>
                <div class="flex gap-1 ml-auto">
                  <button @click="prevTech" class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all flex items-center justify-center">
                    <i class="fas fa-chevron-left text-xs"></i>
                  </button>
                  <button @click="nextTech" class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all flex items-center justify-center">
                    <i class="fas fa-chevron-right text-xs"></i>
                  </button>
                </div>
              </div>

              <!-- Indicateurs -->
              <div class="flex justify-center gap-1.5 mt-4">
                <button 
                  v-for="(tech, index) in techniciensCarrousel" 
                  :key="'dot-' + tech.id"
                  @click="currentTechIndex = index"
                  class="h-1.5 rounded-full transition-all duration-300"
                  :class="currentTechIndex === index ? 'bg-white w-6' : 'bg-white/30 w-1.5 hover:bg-white/50'"
                ></button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Vague décorative -->
      <div class="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H0Z" fill="#F9FAFB"/>
        </svg>
      </div>
    </section>

    <!-- ============ STATISTIQUES ============ -->
    <section class="bg-white border-y border-gray-100 py-12">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div class="group p-6 text-center rounded-2xl hover:bg-blue-50 transition-all hover:-translate-y-1">
            <div class="text-4xl font-bold text-blue-600 transition-all group-hover:scale-110 inline-block">
              {{ stats.demandes_total || 0 }}
            </div>
            <p class="text-sm text-gray-500 mt-1 font-medium">Demandes publiées</p>
          </div>
          <div class="group p-6 text-center rounded-2xl hover:bg-blue-50 transition-all hover:-translate-y-1">
            <div class="text-4xl font-bold text-blue-600 transition-all group-hover:scale-110 inline-block">
              {{ stats.techniciens_actifs || 0 }}
            </div>
            <p class="text-sm text-gray-500 mt-1 font-medium">Techniciens actifs</p>
          </div>
          <div class="group p-6 text-center rounded-2xl hover:bg-blue-50 transition-all hover:-translate-y-1">
            <div class="text-4xl font-bold text-blue-600 transition-all group-hover:scale-110 inline-block">
              {{ stats.interventions_terminees || 0 }}
            </div>
            <p class="text-sm text-gray-500 mt-1 font-medium">Interventions réalisées</p>
          </div>
          <div class="group p-6 text-center rounded-2xl hover:bg-blue-50 transition-all hover:-translate-y-1">
            <div class="text-4xl font-bold text-blue-600 transition-all group-hover:scale-110 inline-block">
              {{ stats.clients || 0 }}
            </div>
            <p class="text-sm text-gray-500 mt-1 font-medium">Clients satisfaits</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ============ SERVICES ============ -->
    <section id="services" class="py-16 bg-gray-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-12">
          <span class="text-blue-600 font-semibold text-sm uppercase tracking-wider bg-blue-50 px-4 py-1.5 rounded-full">Nos services</span>
          <h2 class="text-3xl md:text-4xl font-bold text-gray-900 mt-4">Types de prestations</h2>
          <p class="text-gray-500 mt-2 max-w-2xl mx-auto">Des techniciens spécialisés pour chaque besoin, partout au Sénégal</p>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div v-for="service in services" :key="service.name" 
               class="group bg-white rounded-2xl border border-gray-200 p-5 text-center hover:shadow-xl transition-all hover:-translate-y-2 hover:border-blue-300 cursor-pointer">
            <div class="w-14 h-14 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-3 group-hover:from-blue-500 group-hover:to-indigo-500 transition-all group-hover:scale-110">
              <i :class="['fas', service.icon, 'text-blue-600 group-hover:text-white transition-colors']"></i>
            </div>
            <p class="text-sm font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">{{ service.name }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ============ DEMANDES RECENTES ============ -->
    <section id="demandes" class="py-16 bg-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-12">
          <div>
            <span class="text-blue-600 font-semibold text-sm uppercase tracking-wider bg-blue-50 px-4 py-1.5 rounded-full">En direct</span>
            <h2 class="text-3xl md:text-4xl font-bold text-gray-900 mt-4">Demandes récentes</h2>
            <p class="text-gray-500 mt-1">Les besoins publiés par les clients</p>
          </div>
          <router-link to="/register" class="group text-blue-600 hover:text-blue-700 font-medium bg-white px-6 py-3 rounded-xl border border-gray-200 hover:border-blue-300 shadow-sm hover:shadow-md transition-all">
            Publier un besoin <i class="fas fa-arrow-right ml-2 group-hover:translate-x-1 transition-transform"></i>
          </router-link>
        </div>

        <div v-if="loadingDemandes" class="text-center py-12">
          <div class="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
          <p class="text-gray-500 mt-4">Chargement des demandes...</p>
        </div>

        <div v-else-if="demandesRecentes.length === 0" class="text-center py-16 bg-gray-50 rounded-2xl border border-gray-200">
          <div class="text-5xl mb-4 text-gray-300">
            <i class="fas fa-inbox"></i>
          </div>
          <p class="text-gray-500 font-medium">Aucune demande active pour le moment</p>
          <p class="text-sm text-gray-400">Soyez le premier à publier un besoin !</p>
        </div>

        <div v-else class="grid md:grid-cols-3 gap-6">
          <div v-for="demande in demandesRecentes" :key="demande.id" 
               class="group bg-white rounded-2xl border border-gray-200 p-6 hover:shadow-xl transition-all hover:-translate-y-2">
            <div class="flex items-center gap-2 mb-3 flex-wrap">
              <span class="px-3 py-1 text-xs font-medium rounded-full" :class="{
                'bg-red-100 text-red-700': demande.type === 'panne',
                'bg-blue-100 text-blue-700': demande.type === 'besoin'
              }">
                <i v-if="demande.type === 'panne'" class="fas fa-wrench mr-1"></i>
                <i v-else class="fas fa-tools mr-1"></i>
                {{ demande.type === 'panne' ? 'Panne' : 'Besoin' }}
              </span>
              <span class="px-3 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700">
                <i class="fas fa-tag mr-1"></i>
                {{ demande.categorie_nom || 'Non catégorisé' }}
              </span>
              <span class="ml-auto text-xs text-gray-400">
                <i class="far fa-clock mr-1"></i>
                {{ new Date(demande.created_at).toLocaleDateString('fr-FR') }}
              </span>
            </div>
            <h3 class="font-semibold text-gray-800 text-lg group-hover:text-blue-600 transition-colors">{{ demande.titre }}</h3>
            <p class="text-sm text-gray-600 line-clamp-2 mt-1">{{ demande.description }}</p>
            <div class="flex items-center gap-4 mt-4 pt-4 border-t border-gray-100 text-xs text-gray-400">
              <span class="flex items-center gap-1">
                <i class="fas fa-map-marker-alt text-blue-500"></i>
                {{ demande.adresse || 'Dakar' }}
              </span>
              <span class="flex items-center gap-1">
                <i class="fas fa-user text-blue-500"></i>
                {{ demande.client_nom || 'Anonyme' }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ============ COMMENT CA MARCHE ============ -->
    <section id="how-it-works" class="py-16 bg-gray-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-12">
          <span class="text-blue-600 font-semibold text-sm uppercase tracking-wider bg-blue-50 px-4 py-1.5 rounded-full">Processus</span>
          <h2 class="text-3xl md:text-4xl font-bold text-gray-900 mt-4">Comment ça marche ?</h2>
          <p class="text-gray-500 mt-2 max-w-2xl mx-auto">4 étapes simples pour trouver votre technicien</p>
        </div>

        <div class="grid md:grid-cols-4 gap-6">
          <div v-for="(step, index) in steps" :key="index" 
               class="relative group bg-white rounded-2xl border border-gray-200 p-6 text-center hover:shadow-xl transition-all hover:-translate-y-2 hover:border-blue-300">
            <div class="absolute -top-3 -right-3 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-lg">
              {{ index + 1 }}
            </div>
            <div class="w-20 h-20 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4 group-hover:from-blue-500 group-hover:to-indigo-500 transition-all group-hover:scale-110 shadow-sm group-hover:shadow-lg">
              <i :class="['fas', step.icon, 'text-blue-600 group-hover:text-white transition-colors']"></i>
            </div>
            <h3 class="font-bold text-gray-800 text-lg">{{ step.title }}</h3>
            <p class="text-sm text-gray-500 mt-2 leading-relaxed">{{ step.description }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ============ CTA FINAL ============ -->
    <section class="relative overflow-hidden bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-800 py-20">
      <div class="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl"></div>
      <div class="absolute bottom-0 left-0 w-64 h-64 bg-blue-400/10 rounded-full blur-2xl"></div>
      
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
        <div class="bg-white/10 backdrop-blur-sm rounded-3xl p-8 md:p-12 border border-white/20">
          <h2 class="text-3xl md:text-4xl font-bold text-white mb-4">Prêt à trouver votre technicien ?</h2>
          <p class="text-blue-200 text-lg mb-8">Rejoignez des milliers de clients satisfaits</p>
          <router-link to="/register" class="group inline-flex items-center bg-white text-blue-600 hover:bg-gray-50 font-semibold px-10 py-4 rounded-xl transition-all shadow-lg hover:shadow-2xl hover:-translate-y-1 text-lg">
            <i class="fas fa-paper-plane mr-3 group-hover:translate-x-1 transition-transform"></i>
            Publier votre besoin maintenant
          </router-link>
          <p class="text-blue-200/70 text-sm mt-4">
            <i class="fas fa-shield-alt mr-1"></i> Inscription gratuite et sans engagement
          </p>
        </div>
      </div>
    </section>

    <!-- ============ FOOTER ============ -->
    <footer class="bg-gray-900 text-gray-400 pt-16 pb-8">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid md:grid-cols-4 gap-10">
          <div>
            <div class="flex items-center gap-2 mb-4">
              <div class="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center text-white text-sm font-bold shadow-md">
                <i class="fas fa-tools"></i>
              </div>
              <span class="text-xl font-bold text-white">DepanTech</span>
            </div>
            <p class="text-sm leading-relaxed">La plateforme de mise en relation entre clients et techniciens qualifiés au Sénégal.</p>
            <div class="flex gap-4 mt-4">
              <a href="#" class="w-10 h-10 bg-gray-800 rounded-xl flex items-center justify-center hover:bg-blue-600 transition-all hover:-translate-y-1">
                <i class="fab fa-facebook-f"></i>
              </a>
              <a href="#" class="w-10 h-10 bg-gray-800 rounded-xl flex items-center justify-center hover:bg-blue-400 transition-all hover:-translate-y-1">
                <i class="fab fa-twitter"></i>
              </a>
              <a href="#" class="w-10 h-10 bg-gray-800 rounded-xl flex items-center justify-center hover:bg-blue-700 transition-all hover:-translate-y-1">
                <i class="fab fa-linkedin-in"></i>
              </a>
            </div>
          </div>
          
          <div>
            <h4 class="text-white font-semibold mb-4">Services</h4>
            <ul class="space-y-2.5 text-sm">
              <li><a href="#" class="hover:text-white transition-colors hover:translate-x-1 inline-block">Électroménager</a></li>
              <li><a href="#" class="hover:text-white transition-colors hover:translate-x-1 inline-block">Plomberie</a></li>
              <li><a href="#" class="hover:text-white transition-colors hover:translate-x-1 inline-block">Informatique</a></li>
              <li><a href="#" class="hover:text-white transition-colors hover:translate-x-1 inline-block">Climatisation</a></li>
              <li><a href="#" class="hover:text-white transition-colors hover:translate-x-1 inline-block">Électricité</a></li>
            </ul>
          </div>
          
          <div>
            <h4 class="text-white font-semibold mb-4">À propos</h4>
            <ul class="space-y-2.5 text-sm">
              <li><a href="#" class="hover:text-white transition-colors hover:translate-x-1 inline-block">Qui sommes-nous</a></li>
              <li><a href="#" class="hover:text-white transition-colors hover:translate-x-1 inline-block">Contact</a></li>
              <li><a href="#" class="hover:text-white transition-colors hover:translate-x-1 inline-block">CGU</a></li>
            </ul>
          </div>
          
          <div>
            <h4 class="text-white font-semibold mb-4">Contact</h4>
            <ul class="space-y-3 text-sm">
              <li class="flex items-center gap-3">
                <i class="fas fa-envelope text-blue-500 w-5"></i>
                <span>contact@depantech.com</span>
              </li>
              <li class="flex items-center gap-3">
                <i class="fas fa-phone text-blue-500 w-5"></i>
                <span>+221 77 123 45 67</span>
              </li>
              <li class="flex items-center gap-3">
                <i class="fas fa-map-marker-alt text-blue-500 w-5"></i>
                <span>Dakar, Sénégal</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div class="border-t border-gray-800 mt-10 pt-8 text-center text-sm">
          <p>&copy; 2026 DepanTech. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import api from '../api/axios'

// ============ SERVICES ============
const services = ref([
  { name: 'Électroménager', icon: 'fa-wrench' },
  { name: 'Plomberie', icon: 'fa-tools' },
  { name: 'Informatique', icon: 'fa-laptop' },
  { name: 'Climatisation', icon: 'fa-snowflake' },
  { name: 'Électricité', icon: 'fa-bolt' },
  { name: 'Serrurerie', icon: 'fa-key' },
])

// ============ STEPS ============
const steps = ref([
  { title: 'Publiez votre besoin', description: 'Décrivez votre panne ou besoin en détail avec photos', icon: 'fa-pen-fancy' },
  { title: 'Recevez des devis', description: 'Les techniciens qualifiés vous proposent leurs services', icon: 'fa-comment-dollar' },
  { title: 'Comparez les offres', description: 'Prix, avis, disponibilité : choisissez le meilleur', icon: 'fa-balance-scale-left' },
  { title: 'Validez et suivez', description: 'Acceptez le devis et suivez l\'intervention en direct', icon: 'fa-handshake' },
])

// ============ STATISTIQUES ============
const stats = ref({
  clients: 0,
  techniciens_actifs: 0,
  demandes_total: 0,
  interventions_terminees: 0
})

// ============ BANNIÈRES ============
const banners = ref([])
const currentBannerIndex = ref(0)

// ============ TECHNICIENS CARROUSEL ============
const techniciensCarrousel = ref([])
const currentTechIndex = ref(0)
const imageErrors = ref([])

// ============ DEMANDES RECENTES ============
const demandesRecentes = ref([])
const loadingDemandes = ref(false)

// ============ FONCTIONS ============

const getPhotoUrl = (photoPath) => {
  if (!photoPath) return null
  if (photoPath.startsWith('http')) return photoPath
  const baseUrl = 'http://localhost:5000'
  if (photoPath.startsWith('uploads/')) return `${baseUrl}/${photoPath}`
  if (photoPath.startsWith('/')) return `${baseUrl}${photoPath}`
  return `${baseUrl}/${photoPath}`
}

const trackClick = async (bannerId) => {
  if (!bannerId) return
  try {
    await api.post(`/banners/${bannerId}/click`)
  } catch (e) {
    console.error('Erreur tracking:', e)
  }
}

const loadStats = async () => {
  try {
    const res = await api.get('/admin/stats')
    stats.value = res.data.data || {}
  } catch (e) {
    console.error('Erreur stats:', e)
  }
}

const loadBanners = async () => {
  try {
    const res = await api.get('/banners/active')
    banners.value = res.data.data || []
    if (banners.value.length > 0) currentBannerIndex.value = 0
  } catch (e) {
    console.error('Erreur chargement bannières:', e)
  }
}

const loadTechniciens = async () => {
  try {
    const res = await api.get('/techniciens')
    if (res.data.data && res.data.data.length > 0) {
      techniciensCarrousel.value = res.data.data.map(tech => ({
        ...tech,
        localisation: 'Dakar, Sénégal'
      }))
      imageErrors.value = new Array(techniciensCarrousel.value.length).fill(false)
    } else {
      techniciensCarrousel.value = [
        { id: 1, nom: 'Ibrahima Diallo', specialite: 'Électroménager', moyenne_note: 4.8, nombre_avis: 15, localisation: 'Dakar', photo_url: '' },
        { id: 2, nom: 'Fatou Sarr', specialite: 'Plomberie', moyenne_note: 4.9, nombre_avis: 22, localisation: 'Dakar', photo_url: '' },
      ]
      imageErrors.value = new Array(techniciensCarrousel.value.length).fill(false)
    }
  } catch (e) {
    console.error('Erreur chargement techniciens:', e)
  }
}

const loadDemandesRecentes = async () => {
  loadingDemandes.value = true
  try {
    const res = await api.get('/demandes/all')
    const allDemandes = res.data.data || []
    demandesRecentes.value = allDemandes.filter(d => d.statut !== 'terminee').slice(0, 6)
  } catch (e) {
    console.error('Erreur demandes:', e)
  } finally {
    loadingDemandes.value = false
  }
}

// ============ CARROUSEL BANNIÈRES ============
const prevBanner = () => {
  if (banners.value.length === 0) return
  currentBannerIndex.value = currentBannerIndex.value > 0 
    ? currentBannerIndex.value - 1 
    : banners.value.length - 1
}

const nextBanner = () => {
  if (banners.value.length === 0) return
  currentBannerIndex.value = (currentBannerIndex.value + 1) % banners.value.length
}

// ============ CARROUSEL TECHNICIENS ============
const prevTech = () => {
  if (techniciensCarrousel.value.length === 0) return
  currentTechIndex.value = currentTechIndex.value > 0 
    ? currentTechIndex.value - 1 
    : techniciensCarrousel.value.length - 1
}

const nextTech = () => {
  if (techniciensCarrousel.value.length === 0) return
  currentTechIndex.value = (currentTechIndex.value + 1) % techniciensCarrousel.value.length
}

let techAutoSlideInterval = null
let bannerAutoSlideInterval = null

const startAutoSlides = () => {
  if (techniciensCarrousel.value.length > 1) {
    techAutoSlideInterval = setInterval(nextTech, 5000)
  }
  if (banners.value.length > 1) {
    bannerAutoSlideInterval = setInterval(nextBanner, 6000)
  }
}

const stopAutoSlides = () => {
  if (techAutoSlideInterval) {
    clearInterval(techAutoSlideInterval)
    techAutoSlideInterval = null
  }
  if (bannerAutoSlideInterval) {
    clearInterval(bannerAutoSlideInterval)
    bannerAutoSlideInterval = null
  }
}

// ============ LIFECYCLE ============
onMounted(() => {
  loadStats()
  loadBanners()
  loadDemandesRecentes()
  loadTechniciens()
  setTimeout(startAutoSlides, 1500)
})

onUnmounted(stopAutoSlides)
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* ============ ANIMATIONS BANNIÈRES ============ */
.banner-fade-enter-active,
.banner-fade-leave-active {
  transition: all 0.8s ease-in-out;
}

.banner-fade-enter-from {
  opacity: 0;
  transform: scale(1.05);
}

.banner-fade-enter-to {
  opacity: 1;
  transform: scale(1);
}

.banner-fade-leave-from {
  opacity: 1;
  transform: scale(1);
}

.banner-fade-leave-to {
  opacity: 0;
  transform: scale(0.95);
}

/* ============ SLIDE IN LEFT ============ */
@keyframes slideInLeft {
  from {
    opacity: 0;
    transform: translateX(-40px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.animate-slide-in-left {
  animation: slideInLeft 0.9s ease-out forwards;
}

/* ============ FADE IN UP ============ */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in-up {
  animation: fadeInUp 0.8s ease-out forwards;
}

.animation-delay-200 {
  animation-delay: 0.2s;
}
</style>