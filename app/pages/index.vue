<script setup>
import { ref, computed } from 'vue';
import { useToast } from 'primevue/usetoast';
import { useConfirm } from 'primevue/useconfirm';
import {FilterMatchMode} from '@primevue/core/api';
import StoryDeleteModal from '~/components/StoryDeleteModal.vue';


//Modals 
const showModal = ref(false);
const editOpen = ref(false);
const deleteOpen = ref(false);
const previewOpen = ref(false);


// Services pour les notifications et confirmations
const toast = useToast();
const confirm = useConfirm();

const verify_date = ref(false)

// État de la recherche
const searchQuery = ref('');

const filters = ref({
    'global': {value: null, matchMode: FilterMatchMode.CONTAINS},
});

// État des dialogs (fenêtres modales)
const previewDialog = ref(false);
const articleDialog = ref(false);
const editMode = ref(false);

// Article sélectionné pour l'aperçu
const selectedArticle = ref(null);

// Retourner l'URL
const convertToURL = (media_path) => {
    let baseUrl = 'http://192.168.31.78:8182/employee-life-experience/medias/showByPath/' 
    let completeURL = baseUrl + media_path;
    //console.log("Valeur de l'URL media", completeURL )
    return completeURL;
}

const imagePreview = (medias_list) => {
  let baseUrl = 'http://192.168.31.78:8182/employee-life-experience/medias/showByPath/';
  for (let index = 0; index < medias_list.length; index++) {
    if (isImage(medias_list[index]) ) {
      let previewURL = baseUrl + medias_list[index].url;
      return previewURL;
    }
    
  }

}


// ----------------------------------------------------- NEW
const layout = ref('grid');
const options = ref(['list', 'grid']);
const sortKey = ref();
const sortOrder = ref();
const sortField = ref();
const sortOptions = ref([
    {label: 'Du plus récent au plus ancien', value: '!startAt'},
    {label: 'Du plus ancien au plus récent', value: 'startAt'},
]);
const onSortChange = (event) => {
    const value = event.value.value;
    const sortValue = event.value;

    if (value.indexOf('!') === 0) {
        sortOrder.value = -1;
        sortField.value = value.substring(1, value.length);
        sortKey.value = sortValue;
    }
    else {
        sortOrder.value = 1;
        sortField.value = value;
        sortKey.value = sortValue;
    }
};

const getSeverity = (item_status) => {
    switch (item_status) {
        case 'ACTIVE':
            return 'success';

        case 'LOWSTOCK':
            return 'warn';

        case 'DELETED':
            return 'danger';

        default:
            return null;
    }
}
// ---------------------------------------------------------

// Helpers pour détecter le type média
const isImage = (media) => media.type?.startsWith("image") || /\.(jpg|jpeg|png|gif|webp)$/i.test(media.url)
const isVideo = (media) => media.type?.startsWith("video") || /\.(mp4|mov|avi|mkv|webm)$/i.test(media.url)

// Formulaire pour ajouter/modifier un article
const articleForm = ref({
  id: null,
  title: '',
  type: 'text',
  content: '',
  image: '',
  author: '',
  publishDate: new Date(),
  status: 'draft'
});

// Options pour les dropdowns
const contentTypes = [
  { label: 'Article Texte', value: 'text' },
  { label: 'Vidéo', value: 'video' }
];

const statusOptions = [
  { label: 'Brouillon', value: 'draft' },
  { label: 'Publié', value: 'published' }
];

//
// Données mockées - En production, ces données viendraient d'une API
// Utiliser fetch() ou $fetch() pour charger depuis un backend
//
const articles = ref([
  {
    id: 1,
    title: 'Les tendances du développement web en 2026',
    type: 'text',
    content: 'Le développement web continue d\'évoluer rapidement. Voici les principales tendances à suivre cette année...',
    image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400',
    author: 'Jean Dupont',
    publishDate: new Date('2026-01-15'),
    status: 'published'
  },
  {
    id: 2,
    title: 'Introduction à Vue.js 4',
    type: 'video',
    content: 'https://youtube.com/watch?v=example',
    image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400',
    author: 'Marie Martin',
    publishDate: new Date('2026-02-01'),
    status: 'published'
  },
  {
    id: 3,
    title: 'Guide complet de Tailwind CSS',
    type: 'text',
    content: 'Tailwind CSS est un framework CSS utility-first qui permet de créer rapidement des interfaces modernes...',
    image: 'https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?w=400',
    author: 'Pierre Dubois',
    publishDate: new Date('2026-01-20'),
    status: 'published'
  },
  {
    id: 4,
    title: 'Les bases de PrimeVue',
    type: 'video',
    content: 'https://youtube.com/watch?v=example2',
    image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400',
    author: 'Sophie Leroy',
    publishDate: new Date('2026-02-05'),
    status: 'draft'
  },
  {
    id: 5,
    title: 'Optimisation des performances en Nuxt',
    type: 'text',
    content: 'L\'optimisation des performances est cruciale pour offrir une expérience utilisateur de qualité...',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400',
    author: 'Jean Dupont',
    publishDate: new Date('2026-02-10'),
    status: 'published'
  }
]);

//
// Computed properties pour les statistiques
// Ces propriétés sont recalculées automatiquement quand les données changent
//
const textArticlesCount = computed(() => {
  return articles.value.filter(a => a.type === 'text').length;
});

const videoArticlesCount = computed(() => {
  return articles.value.filter(a => a.type === 'video').length;
});

const weekArticlesCount = computed(() => {
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  return articles.value.filter(a => new Date(a.publishDate) >= oneWeekAgo).length;
});

//
// Filtrage des articles en fonction de la recherche
// Recherche dans le titre, l'auteur et le type
//
const filteredArticles = computed(() => {
  if (!searchQuery.value) return articles.value;

  const query = searchQuery.value.toLowerCase();
  return articles.value.filter(article => {
    return article.title.toLowerCase().includes(query) ||
        article.author.toLowerCase().includes(query) ||
        article.type.toLowerCase().includes(query);
  });
});

//
// Fonction pour formater la date
// Convertit une date en format lisible
//
const formatDate = (date) => {
  return new Date(date).toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

//
// Ouvrir le dialog pour ajouter un nouvel article
// Réinitialise le formulaire et passe en mode création
//
const openAddDialog = () => {
  editMode.value = false;
  articleForm.value = {
    id: null,
    title: '',
    type: 'text',
    content: '',
    image: '',
    author: '',
    publishDate: new Date(),
    status: 'draft'
  };
  articleDialog.value = true;
};

//
// Voir l'aperçu d'un article dans une modale
// Affiche rapidement le contenu sans quitter la page
//
const viewArticle = (article) => {
  selectedArticle.value = { ...article };
  previewOpen.value = true;
};


// Pré-remplit le formulaire avec les données de l'article
//
const editArticle = (article) => {
  articleForm.value = { ...article };
  editOpen.value = true;


};

// Reload de la page principale
const refreshArticles = () => {
  getStories();
}


// Données à afficher -- STATS
const nbr_articles = ref(0)
const last_article_date = ref('')
//
// Modifier depuis l'aperçu
// Ferme la modale d'aperçu et ouvre le formulaire d'édition
//
const editFromPreview = () => {
  previewDialog.value = false;
  editArticle(selectedArticle.value);
};

//
// Sauvegarder l'article (création ou modification)
// Validation des champs puis ajout/mise à jour dans la liste
//
async function saveArticle() {
  // Validation simple des champs requis
  if (!articleForm.value.title || !articleForm.value.content || !articleForm.value.author) {
    toast.add({
      severity: 'warn',
      summary: 'Attention',
      detail: 'Veuillez remplir tous les champs obligatoires',
      life: 3000
    });
    return;

  }
    // Procéder à l'envoi par POST du contenu 
    try {
    const request_body = {
      title : articleForm.value.title,
      content : articleForm.value.content,
      author : articleForm.value.author,
      category : articleForm.value.type
      
    }
    const apiClientPost = useApiClient();

    /// le token est géré automatiquement
    const response = await apiClientPost.post('/news',request_body);

    console.log("=======API-Ajout-News-Debut=======");
    console.log(response);
    console.log("=======API-Ajout-News-Fin=======");

      
    } catch (err) {
    console.error("Erreur:", err)
  

    toast.add({
      severity: 'error',
      summary: 'Erreur',
      detail: err.message || 'Impossible de charger les news',
      life: 3000
    })
      
    }
  
   /*

  if (editMode.value) {
    // Mode édition : mettre à jour l'article existant
    const index = articles.value.findIndex(a => a.id === articleForm.value.id);
    if (index !== -1) {
      articles.value[index] = { ...articleForm.value };
      toast.add({
        severity: 'success',
        summary: 'Succès',
        detail: 'Article modifié avec succès',
        life: 3000
      });
    }
  } else {
    // Mode création : ajouter un nouvel article
    const newArticle = {
      ...articleForm.value,
      id: articles.value.length + 1,
      publishDate: new Date()
    };
    articles.value.unshift(newArticle); // Ajouter au début de la liste
    toast.add({
      severity: 'success',
      summary: 'Succès',
      detail: 'Article créé avec succès',
      life: 3000
    });
  }

  */

  // Fermer le dialog et réinitialiser le formulaire
  articleDialog.value = false;
}

//
// Confirmer la suppression d'un article
// Utilise le service de confirmation pour demander validation à l'utilisateur
//
const confirmDelete = (article) => {
  selectedArticle.value = { ...article };
  deleteOpen.value = true;

};




function analyserStories(news_list) {
    console.log("Valeur de Story list",news_list)
  if (!news_list || !Array.isArray(news_list)) {
    console.log("Liste vide ")
    return { message: "Liste vide ou invalide" }
  }
    

  const now = new Date()
  const stories = news_list

  const totalStories = stories.length
  const storiesPubliees = stories.filter(s => new Date(s.startAt) <= now).length
  const storiesNonPubliees = stories.filter(s => new Date(s.startAt) > now).length

  const prochainesDates = stories
    .map(s => new Date(s.startAt))
    .filter(date => date > now)

  const prochainePublication = prochainesDates.length > 0
    ? new Date(Math.min(...prochainesDates)).toISOString()
    : null

  return {
    totalStories,
    storiesPubliees,
    storiesNonPubliees,
    prochainePublication
  }
}


//Supprimer un article de la liste
//Filtre la liste pour retirer l'article supprimé

async function deleteArticle(article_id) {
  const index = articles.value.findIndex(a => a.id === article_id);
  if (index !== -1) {
    articles.value.splice(index, 1);
    toast.add({
      severity: 'success',
      summary: 'Succès',
      detail: 'Article supprimé avec succès',
      life: 3000
    });
  }


      try {

    const apiClientDelete = useApiClient();

    /// le token est géré automatiquement
    const response = await apiClientDelete.del('/news/'+article_id);

    console.log("=======API-SUppression-News-Debut=======");
    console.log(response);
    console.log("=======API-Suppression-News-Fin=======");

      
    } catch (err) {
    console.error("Erreur:", err)
  

    toast.add({
      severity: 'error',
      summary: 'Erreur',
      detail: err.message || 'Impossible de charger les news',
      life: 3000
    })
      
    }


}


const news_list = ref([]);
// Objet stats initialisé vide
const stats = ref({
  totalStories: 0,          // nombre total
  storiesPubliees: 0,       // déjà publiées
  storiesNonPubliees: 0,    // non publiées
  prochainePublication: null // date ISO ou null
})

async function getStories() {
  try {
    const apiClient = useApiClient();

    /// le token est géré automatiquement
    const response = await apiClient.get('/stories?page=0&size=1000');

    console.log("=======API-Liste-Stories-Debut=======");
    console.log(response);
    console.log("=======API-Liste-Stories-Fin=======");

      if (response.success) {
      news_list.value = response.data || []
      console.log("Nombre de stories:", news_list.value.length)
      //nbr_articles.value = news_list.value.length
      stats.value = analyserStories(news_list.value)
      //console.log(stats.value)


    } else {
      throw new Error(response.error.message)
    }
    
  } catch (err) {
    console.error("Erreur:", err)
    news_list.value = []

    toast.add({
      severity: 'error',
      summary: 'Erreur',
      detail: err.message || 'Impossible de charger les news',
      life: 3000
    })
  }
}

const load_news_stats = () => {

  // last_article_date = formatDate(news_list.value[0].createdAt)
}

/// Charger les salles au montage du composant
onMounted(() => {
  getStories();
})

</script>

<template>
  <div class="p-8">
    <!-- Header -->
    <div class="flex items-center justify-between mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">Gestion des stories</h1>
        <p class="text-gray-600 mt-1">Gérez tous vos articles de blog et vidéos</p>
      </div>
      <Button
          label="Ajouter une nouvelle story"
          icon="pi pi-plus"
          class="bg-orange-500 border-orange-500 hover:bg-orange-600"
          severity="warn"
          @click="showModal = true"
      >
    <!-- <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5" d="M15 12h-3m0 0H9m3 0V9m0 3v3m10-3c0 4.714 0 7.071-1.465 8.535C19.072 22 16.714 22 12 22s-7.071 0-8.536-1.465C2 19.072 2 16.714 2 12s0-7.071 1.464-8.536C4.93 2 7.286 2 12 2s7.071 0 8.535 1.464c.974.974 1.3 2.343 1.41 4.536"/></svg> -->
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" d="M14.5 6.5h3m0 0h3m-3 0v3m0-3v-3"/><path d="M2.5 6.5c0-1.886 0-2.828.586-3.414S4.614 2.5 6.5 2.5s2.828 0 3.414.586s.586 1.528.586 3.414s0 2.828-.586 3.414s-1.528.586-3.414.586s-2.828 0-3.414-.586S2.5 8.386 2.5 6.5Zm11 11c0-1.886 0-2.828.586-3.414s1.528-.586 3.414-.586s2.828 0 3.414.586s.586 1.528.586 3.414s0 2.828-.586 3.414s-1.528.586-3.414.586s-2.828 0-3.414-.586s-.586-1.528-.586-3.414Z"/><path d="M2.5 17.5c0-1.886 0-2.828.586-3.414S4.614 13.5 6.5 13.5s2.828 0 3.414.586s.586 1.528.586 3.414s0 2.828-.586 3.414s-1.528.586-3.414.586s-2.828 0-3.414-.586S2.5 19.386 2.5 17.5Z" opacity="0.5"/></g></svg>
    Ajouter un nouvelle story
  </Button>
    </div>



    <NouveauModalStory :show="showModal" @close="showModal = false" @saved="refreshArticles" />

    <!-- Statistiques rapides -->
    <div class="grid grid-cols-4 gap-6 mb-8">
      <div class="bg-white rounded-xl p-6 border border-gray-200">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600 mb-1">Total Stories</p>
            <h3 class="text-3xl font-bold text-gray-900">{{ stats.totalStories }}</h3>
          </div>
          <div class="p-3 bg-orange-50 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" class="text-2xl text-orange-500" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" d="M2.07 5.258C2 5.626 2 6.068 2 6.95V14c0 3.771 0 5.657 1.172 6.828S6.229 22 10 22h4c3.771 0 5.657 0 6.828-1.172S22 17.771 22 14v-2.202c0-2.632 0-3.949-.77-4.804a3 3 0 0 0-.224-.225C20.151 6 18.834 6 16.202 6h-.374c-1.153 0-1.73 0-2.268-.153a4 4 0 0 1-.848-.352C12.224 5.224 11.816 4.815 11 4l-.55-.55c-.274-.274-.41-.41-.554-.53a4 4 0 0 0-2.18-.903C7.53 2 7.336 2 6.95 2c-.883 0-1.324 0-1.692.07A4 4 0 0 0 2.07 5.257M16.283 3c.365 0 .548 0 .702.02c1.018.14 1.828.943 2.014 1.98a5 5 0 0 0-.461-.081c-.64-.084-1.448-.084-2.45-.084h-.334c-.942 0-1.3-.005-1.625-.101a2.5 2.5 0 0 1-.542-.233c-.296-.17-.552-.428-1.218-1.118L12 3zM13 9.25a.75.75 0 0 0 0 1.5h5a.75.75 0 0 0 0-1.5z" clip-rule="evenodd"/></svg>
            <i class="pi pi-file text-2xl text-orange-500"></i>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl p-6 border border-gray-200">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600 mb-1">Publications en cours</p>
            <h3 class="text-3xl font-bold text-gray-900">{{ stats.storiesPubliees }}</h3>
          </div>
          <div class="p-3 bg-blue-50 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" class=" text-2xl text-blue-500" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M9.778 21h4.444c3.121 0 4.682 0 5.803-.735a4.4 4.4 0 0 0 1.226-1.204c.749-1.1.749-2.633.749-5.697s0-4.597-.749-5.697a4.4 4.4 0 0 0-1.226-1.204c-.72-.473-1.622-.642-3.003-.702c-.659 0-1.226-.49-1.355-1.125A2.064 2.064 0 0 0 13.634 3h-3.268c-.988 0-1.839.685-2.033 1.636c-.129.635-.696 1.125-1.355 1.125c-1.38.06-2.282.23-3.003.702A4.4 4.4 0 0 0 2.75 7.667C2 8.767 2 10.299 2 13.364s0 4.596.749 5.697c.324.476.74.885 1.226 1.204C5.096 21 6.657 21 9.778 21" opacity="0.5"/><path fill="currentColor" d="M17.556 9.272a.826.826 0 0 0-.833.819c0 .452.373.818.833.818h1.111c.46 0 .834-.367.834-.818a.826.826 0 0 0-.834-.819z"/><path fill="currentColor" fill-rule="evenodd" d="M12 9.272c-2.3 0-4.166 1.832-4.166 4.091s1.865 4.091 4.167 4.091c2.3 0 4.166-1.831 4.166-4.09s-1.865-4.092-4.166-4.092m0 1.637c-1.38 0-2.5 1.099-2.5 2.454s1.12 2.455 2.5 2.455c1.381 0 2.5-1.099 2.5-2.455c0-1.355-1.119-2.454-2.5-2.454" clip-rule="evenodd"/></svg>
            <i class=" text-2xl text-blue-500"></i>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl p-6 border border-gray-200">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600 mb-1">Publication à venir</p>
            <h3 class="text-3xl font-bold text-gray-900">{{ stats.storiesNonPubliees }}</h3>
          </div>
          <div class="p-3 bg-blue-50 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" class="text-2xl text-blue-500" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M2 11.5c0-3.287 0-4.931.908-6.038a4 4 0 0 1 .554-.554C4.57 4 6.212 4 9.5 4c3.287 0 4.931 0 6.038.908a4 4 0 0 1 .554.554C17 6.57 17 8.212 17 11.5v1c0 3.287 0 4.931-.908 6.038a4 4 0 0 1-.554.554C14.43 20 12.788 20 9.5 20c-3.287 0-4.931 0-6.038-.908a4 4 0 0 1-.554-.554C2 17.43 2 15.788 2 12.5z" opacity="0.5"/><path fill="currentColor" d="m17 9.5l.658-.329c1.946-.973 2.92-1.46 3.63-1.02c.712.44.712 1.528.712 3.703v.292c0 2.176 0 3.263-.711 3.703c-.712.44-1.685-.047-3.63-1.02L17 14.5z"/></svg>
            <i class="text-2xl text-purple-500"></i>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl p-6 border border-gray-200">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600 mb-1">Prochaine publication</p>
            <h3 class="text-xl font-semibold text-gray-900">{{ formatDate(stats.prochainePublication) }}</h3>
          </div>
          <div class="p-3 bg-orange-50 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" class="text-2xl text-orange-500" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M6.94 2c.416 0 .753.324.753.724v1.46c.668-.012 1.417-.012 2.26-.012h4.015c.842 0 1.591 0 2.259.013v-1.46c0-.4.337-.725.753-.725s.753.324.753.724V4.25c1.445.111 2.394.384 3.09 1.055c.698.67.982 1.582 1.097 2.972L22 9H2v-.724c.116-1.39.4-2.302 1.097-2.972s1.645-.944 3.09-1.055V2.724c0-.4.337-.724.753-.724"/><path fill="currentColor" d="M22 14v-2c0-.839-.004-2.335-.017-3H2.01c-.013.665-.01 2.161-.01 3v2c0 3.771 0 5.657 1.172 6.828S6.228 22 10 22h4c3.77 0 5.656 0 6.828-1.172S22 17.772 22 14" opacity="0.5"/><path fill="currentColor" d="M18 17a1 1 0 1 1-2 0a1 1 0 0 1 2 0m0-4a1 1 0 1 1-2 0a1 1 0 0 1 2 0m-5 4a1 1 0 1 1-2 0a1 1 0 0 1 2 0m0-4a1 1 0 1 1-2 0a1 1 0 0 1 2 0m-5 4a1 1 0 1 1-2 0a1 1 0 0 1 2 0m0-4a1 1 0 1 1-2 0a1 1 0 0 1 2 0"/></svg>
            <i class="text-2xl text-green-500"></i>
          </div>
        </div>
      </div>
    </div>

    <!-- DataTable avec tous les articles -->
     <div class="bg-white rounded-xl border border-gray-200">
      <!-- <div class="p-6 border-b border-gray-200">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-900">Liste des Articles</h2>
          <span class="flex items-center gap-2">
            <InputText
                v-model="searchQuery"
                placeholder="Rechercher un article..."
                class="w-80"
            >
              <template #prefix>
                <i class="pi pi-search"></i>
              </template>
            </InputText>
          </span>
        </div>
      </div> -->

      <!--
        DataTable PrimeVue pour afficher la liste des articles
        - paginator: active la pagination
        - :rows: nombre d'éléments par page
        - :value: données à afficher (articles filtrés)
        - responsiveLayout: adapte le tableau aux écrans mobiles
      -->

          <div class="card">
        <DataView :value="news_list" :layout="layout" :sortOrder="sortOrder" :sortField="sortField">
            <template #header>
                <div class="flex justify-between">
                    <Select v-model="sortKey" :options="sortOptions" optionLabel="label" placeholder="Trier par date" @change="onSortChange($event)" />
                    <SelectButton v-model="layout" :options="options" :allowEmpty="false">
                        <template #option="{ option }">
                            <i :class="[option === 'list' ? 'pi pi-bars' : 'pi pi-table']" />
                        </template>
                    </SelectButton>
                </div>
            </template>

            <template #list="slotProps">
                <div class="flex flex-col">
                    <div v-for="item in slotProps.items" :key="item.id">
                        <div class="flex flex-col sm:flex-row sm:items-center p-6 gap-4" :class="{ 'border-t border-gray-100 dark:border-gray-200': index !== 0 }">
                            <div class="md:w-40 relative">
                                <img class="block xl:block mx-auto rounded w-full" :src="imagePreview(item.medias)" :alt="item.title" />
                                 <div class="absolute bg-black/70 rounded-border" style="left: 4px; top: 4px">
                                    <Tag :value="item.status" :severity="getSeverity(item.status)"></Tag>
                                </div>
                            </div>
                            <div class="flex flex-col md:flex-row justify-between md:items-center flex-1 gap-6">
                                <div class="flex flex-row md:flex-col justify-between items-start gap-2">
                                    <div>
                                        <span class="font-medium text-surface-500 dark:text-surface-400 text-sm">{{ item.description }}</span>
                                        <div class="text-lg font-medium mt-2">{{ item.title }}</div>
                                    </div>
                                </div>
                                <div class="flex flex-col md:items-end gap-8">
                                    <div class="flex flex-row-reverse md:flex-row gap-2">
                                        <Button  class="flex-auto whitespace-nowrap" @click="viewArticle(item)">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" d="M9 4.46A9.8 9.8 0 0 1 12 4c4.182 0 7.028 2.5 8.725 4.704C21.575 9.81 22 10.361 22 12c0 1.64-.425 2.191-1.275 3.296C19.028 17.5 16.182 20 12 20s-7.028-2.5-8.725-4.704C2.425 14.192 2 13.639 2 12c0-1.64.425-2.191 1.275-3.296A14.5 14.5 0 0 1 5 6.821"/><path d="M15 12a3 3 0 1 1-6 0a3 3 0 0 1 6 0Z"/></g></svg> 
                                        Afficher
                                        </Button>
                                        <Button icon="pi pi-heart" variant="outlined" @click="confirmDelete(item)">
                                         <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" d="M20.5 6h-17m15.333 2.5l-.46 6.9c-.177 2.654-.265 3.981-1.13 4.79s-2.196.81-4.856.81h-.774c-2.66 0-3.991 0-4.856-.81c-.865-.809-.954-2.136-1.13-4.79l-.46-6.9M9.5 11l.5 5m4.5-5l-.5 5"/><path d="M6.5 6h.11a2 2 0 0 0 1.83-1.32l.034-.103l.097-.291c.083-.249.125-.373.18-.479a1.5 1.5 0 0 1 1.094-.788C9.962 3 10.093 3 10.355 3h3.29c.262 0 .393 0 .51.019a1.5 1.5 0 0 1 1.094.788c.055.106.097.23.18.479l.097.291A2 2 0 0 0 17.5 6"/></g></svg>

                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </template>

            <template #grid="slotProps">
                <div class="grid grid-cols-12 gap-1">
                    <div v-for="item in slotProps.items" :key="item.id" class="col-span-4 ">
                        <div class="p-6 border border-gray-200 dark:border-gray-200 bg-surface-0 dark:bg-surface-900 rounded flex flex-col" style="max-width: 300px">
                            <div class="bg-surface-50 flex justify-center rounded p-4">
                                <div class="relative mx-auto">
                                    <img class="rounded w-full" :src="imagePreview(item.medias)" :alt="item.name" style="max-width: 200px"/>
                                    <div class="absolute bg-black/70 rounded-border" style="left: 4px; top: 4px">
                                        <Tag :value="item.status" class="text-sm" :severity="getSeverity(item.status)"></Tag>
                                    </div>
                                </div>
                            </div>
                            <div class="pt-6">
                                <div class="flex flex-row justify-between items-start gap-2">
                                    <div>
                                        <span class="font-medium text-surface-500 dark:text-surface-400 text-sm">{{ item.description }}</span>
                                        <div class="text-lg font-medium mt-1">{{ item.title }}</div>
                                    </div>

                                </div>
                                <div class="flex flex-col gap-6 mt-6">
                                    <div class="flex gap-2">
                                        <Button   class="flex-auto whitespace-nowrap" @click="viewArticle(item)">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" d="M9 4.46A9.8 9.8 0 0 1 12 4c4.182 0 7.028 2.5 8.725 4.704C21.575 9.81 22 10.361 22 12c0 1.64-.425 2.191-1.275 3.296C19.028 17.5 16.182 20 12 20s-7.028-2.5-8.725-4.704C2.425 14.192 2 13.639 2 12c0-1.64.425-2.191 1.275-3.296A14.5 14.5 0 0 1 5 6.821"/><path d="M15 12a3 3 0 1 1-6 0a3 3 0 0 1 6 0Z"/></g></svg> &nbsp;
                                        Afficher
                                        </Button>
                                        <Button icon="pi pi-heart" variant="outlined" @click="confirmDelete(item)">
                                         <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" d="M20.5 6h-17m15.333 2.5l-.46 6.9c-.177 2.654-.265 3.981-1.13 4.79s-2.196.81-4.856.81h-.774c-2.66 0-3.991 0-4.856-.81c-.865-.809-.954-2.136-1.13-4.79l-.46-6.9M9.5 11l.5 5m4.5-5l-.5 5"/><path d="M6.5 6h.11a2 2 0 0 0 1.83-1.32l.034-.103l.097-.291c.083-.249.125-.373.18-.479a1.5 1.5 0 0 1 1.094-.788C9.962 3 10.093 3 10.355 3h3.29c.262 0 .393 0 .51.019a1.5 1.5 0 0 1 1.094.788c.055.106.097.23.18.479l.097.291A2 2 0 0 0 17.5 6"/></g></svg>

                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </template>
        </DataView>
    </div>

    </div>



    <StoryDeleteModal
  :show="deleteOpen"
  :article="selectedArticle"
  @close="deleteOpen = false"
  @deleted="refreshArticles"
/>

<StoryPreviewModal
  :show="previewOpen"
  :story="selectedArticle"
  @close="previewOpen = false"
/>
    <!--
      Dialog pour l'aperçu rapide d'un article
      Permet de voir rapidement le contenu sans ouvrir une nouvelle page
    -->
    <Dialog
        v-model:visible="previewDialog"
        :modal="true"
        :style="{ width: '400px', height: '800px'  }"
        header="Aperçu de l'Article"
        contentClass="bg-gray-200"
    >
      <div v-if="selectedArticle" class="space-y-4">
        <!-- Image de l'article -->
          <!-- Media Preview -->
          <div v-if="selectedArticle.medias?.length" class="space-y-3">
            <h4 class="text-lg font-semibold text-gray-700 mb-2">
              Médias
            </h4>

            <div class="grid grid-cols-3 gap-4">
              <div
                v-for="(media, index) in selectedArticle.medias"
                :key="index"
                class="relative rounded-lg border shadow-sm bg-gray-50 overflow-hidden"
              >
                <!-- IMAGE -->
                <img
                  v-if="isImage(media)"
                  :src="convertToURL(media.url)"
                  class="object-cover w-full h-32"
                />

                <!-- VIDEO -->
                <video
                  v-if="isVideo(media)"
                  controls
                  class="object-cover w-full h-32"
                >
                  <source :src="convertToURL(media.url)" />
                </video>
              </div>
            </div>
          </div>

        <!-- Informations de l'article -->
        <div class="flex items-center gap-4 text-sm text-gray-600">
          <span class="flex items-center gap-2">
            <i class="pi pi-user"></i>
            {{ selectedArticle.author }}
          </span>
          <span class="flex items-center gap-2">
            <i class="pi pi-calendar"></i>
            {{ formatDate(selectedArticle.createdAt) }}
          </span>
          <!-- <span
              class="px-3 py-1 rounded-full text-xs font-medium"
              :class="selectedArticle.type === 'video' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'"
          >
            {{ selectedArticle.type === 'video' ? 'Vidéo' : 'Texte' }}
          </span> -->

        </div>

        <!-- Titre -->
        <h2 class="text-2xl font-bold text-gray-900">{{ selectedArticle.title }}</h2>

        <!-- Contenu ou lien vidéo -->
        <div v-if="selectedArticle.type === 'video'" class="aspect-video bg-gray-100 rounded-lg flex items-center justify-center">
          <div class="text-center">
            <i class="pi pi-video text-6xl text-gray-400 mb-4"></i>
            <p class="text-gray-600">Lien vidéo: <a :href="selectedArticle.content" target="_blank" class="text-orange-500 hover:underline">{{ selectedArticle.content }}</a></p>
          </div>
        </div>
        <div v-else>
          <div class="text-gray-700 leading-relaxed max-w-full overflow-x-hidden break-words whitespace-normal"  v-html="selectedArticle?.content">
          </div>
        </div>
      </div>

      <template #footer>
        <Button label="Fermer" icon="pi pi-times" @click="previewDialog = false" class="p-button-text" />
        <!-- <Button label="Modifier" icon="pi pi-pencil" @click="editFromPreview" class="bg-orange-500 border-orange-500" /> -->
      </template>
    </Dialog>

    <!--
      Dialog pour ajouter/modifier un article
      Formulaire avec tous les champs nécessaires
    -->
    <Dialog
        v-model:visible="articleDialog"
        :modal="true"
        :style="{ width: '800px' }"
        :header="editMode ? 'Modifier l\'Article' : 'Nouvel Article'"
    >
      <div class="space-y-4">
        <!-- Champ Titre -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Titre de l'article *</label>
          <InputText
              v-model="articleForm.title"
              class="w-full"
              placeholder="Entrez le titre de l'article"
          />
        </div>

        <!-- Sélection du type (Texte ou Vidéo) -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Type de contenu *</label>
          <Dropdown
              v-model="articleForm.type"
              :options="contentTypes"
              optionLabel="label"
              optionValue="value"
              placeholder="Sélectionnez le type"
              class="w-full"
          />
        </div>

        <!-- Contenu texte (si type = text) -->
        <div v-if="articleForm.type === 'text'">
          <label class="block text-sm font-medium text-gray-700 mb-2">Contenu de l'article *</label>
          <Textarea
              v-model="articleForm.content"
              rows="10"
              class="w-full"
              placeholder="Rédigez le contenu de votre article..."
          />
        </div>

        <!-- Lien vidéo (si type = video) -->
        <!-- <div v-if="articleForm.type === 'video'">
          <label class="block text-sm font-medium text-gray-700 mb-2">Lien de la vidéo *</label>
          <InputText
              v-model="articleForm.content"
              class="w-full"
              placeholder="https://youtube.com/watch?v=..."
          />
        </div> -->

        <!-- Upload d'image -->
        <!-- <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Image de couverture</label>
          <InputText
              v-model="articleForm.image"
              class="w-full"
              placeholder="URL de l'image ou chemin local"
          />
          <p class="text-xs text-gray-500 mt-1">Format recommandé: 1200x630px</p>
        </div> -->

        <!-- Auteur -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Auteur *</label>
          <InputText
              v-model="articleForm.author"
              class="w-full"
              placeholder="Nom de l'auteur"
          />
        </div>

        <!-- Statut -->
        <!-- <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Statut de publication</label>
          <Dropdown
              v-model="articleForm.status"
              :options="statusOptions"
              optionLabel="label"
              optionValue="value"
              placeholder="Sélectionnez le statut"
              class="w-full"
          />
        </div> -->
      </div>

      <template #footer>
        <Button label="Annuler" icon="pi pi-times" @click="articleDialog = false" class="p-button-text" />
        <Button
            :label="editMode ? 'Mettre à jour' : 'Publier'"
            icon="pi pi-check"
            @click="saveArticle"
            class="bg-orange-500 border-orange-500"
        />
      </template>
    </Dialog>

    <!-- Toast pour les notifications -->
    <Toast />

    <!-- Confirmation Dialog pour la suppression -->
    <ConfirmDialog></ConfirmDialog>
  </div>
</template>

<style scoped>
/* Styles personnalisés pour PrimeVue */
:deep(.p-datatable .p-datatable-tbody > tr > td) {
  padding: 1rem;
}

:deep(.p-button) {
  font-weight: 500;
}

:deep(.p-dialog .p-dialog-header) {
  background: #fff;
  border-bottom: 1px solid #e5e7eb;
}

:deep(.p-dialog .p-dialog-content) {
  padding: 1.5rem;
}


</style>