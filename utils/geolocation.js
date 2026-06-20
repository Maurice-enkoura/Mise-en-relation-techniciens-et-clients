// Calcul de distance (formule de Haversine)
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Rayon de la Terre en km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

// Rayon recommandé selon la localisation (Sénégal)
const getRecommendedRadius = (latitude, longitude) => {
  // Dakar
  const isDakar = latitude >= 14.65 && latitude <= 14.75 && 
                  longitude >= -17.45 && longitude <= -17.35;
  if (isDakar) {
    return parseInt(process.env.DAKAR_RADIUS) || 5;
  }
  
  // Régions (Thiès, Mbour, etc.)
  const isRegion = latitude >= 14.0 && latitude <= 15.5 && 
                   longitude >= -17.0 && longitude <= -16.0;
  if (isRegion) {
    return parseInt(process.env.REGION_RADIUS) || 15;
  }
  
  // Rural
  return parseInt(process.env.RURAL_RADIUS) || 30;
};

// Filtrer les techniciens éligibles
const filterEligibleTechnicians = async (demande, technicians) => {
  const eligible = [];
  
  for (const tech of technicians) {
    // Vérifier la spécialité
    if (tech.specialite !== demande.categorie?.name) {
      continue;
    }
    
    // Calculer la distance
    const distance = calculateDistance(
      parseFloat(demande.latitude),
      parseFloat(demande.longitude),
      parseFloat(tech.latitude),
      parseFloat(tech.longitude)
    );
    
    // Vérifier les rayons
    if (distance <= demande.rayon_recherche_km && 
        distance <= tech.rayon_intervention_km) {
      eligible.push({
        ...tech.toJSON(),
        distance_km: parseFloat(distance.toFixed(2))
      });
    }
  }
  
  return eligible;
};

module.exports = { calculateDistance, getRecommendedRadius, filterEligibleTechnicians };