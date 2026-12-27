// Descriptions courtes (balise meta et aperçus de partage) des pages dont le
// résumé dépasse 155 caractères et finirait coupé par « … ». Chacune condense le
// résumé de sa page sans rien y ajouter : la mettre à jour en même temps que lui
// (tests/seo.test.ts vérifie la longueur et que les chiffres viennent du résumé).
export const DESCRIPTIONS_COURTES: Record<string, string> = {
  '/chats/races/abyssin/':
    'L’Abyssin évoque l’Éthiopie et l’Égypte antique, mais la génétique raconte une tout autre histoire, sans lien avec l’Afrique de l’Est ni les pharaons.',
  '/chats/races/angora-turc/':
    'L’Angora Turc, race naturelle d’Anatolie sauvée in extremis par le zoo d’Ankara, reste plus svelte et sportif que son cousin à poil long.',
  '/chats/races/bengal/':
    'Né d’un croisement avec le chat-léopard d’Asie, le Bengal ne se détient comme un chat ordinaire qu’après plusieurs générations de sélection.',
  '/chats/races/bombay/':
    'Créé pour ressembler à une panthère noire miniature, le Bombay est un chat câlin et collant, qui supporte mal de rester seul de longues heures.',
  '/chats/races/british-shorthair/':
    'Chat « peluche » au flegme légendaire, le British Shorthair est calme et peu actif : son poids est à surveiller de près.',
  '/chats/races/burmese/':
    'La lignée Burmese actuelle remonte à Wong Mau, une chatte ramenée de Birmanie en 1930. À ne pas confondre avec le Sacré de Birmanie.',
  '/chats/races/chartreux/':
    'Robe bleu-gris et regard cuivré : le Chartreux doit son nom à la texture de sa fourrure plutôt qu’aux moines chartreux, contrairement à la légende.',
  '/chats/races/exotic-shorthair/':
    'Le « Persan du paresseux » : visage aplati et calme du Persan, poil court plus simple à entretenir, mais les mêmes vigilances de santé.',
  '/chats/races/himalayen/':
    'Persan colourpoint aux yeux bleus, l’Himalayen n’est pas une race à part en France : le LOOF y voit une variété du Persan.',
  '/chats/races/maine-coon/':
    'L’un des plus grands chats domestiques, le Maine Coon est surtout sociable et attaché à sa famille, loin de l’image du chat indépendant.',
  '/chats/races/mau-egyptien/':
    'Le Mau Égyptien, chat naturellement tacheté, est vif et très attaché à ses maîtres. Il aime courir et grimper et n’apprécie pas la solitude.',
  '/chats/races/munchkin/':
    'Le Munchkin doit ses pattes courtes à une chondrodysplasie. La FIFé ne le reconnaît pas, pour des raisons de bien-être animal.',
  '/chats/races/norvegien/':
    'Le Norvégien, sauvé de l’oubli dans les années 1970, est une race naturelle au pelage imperméable, rendue robuste par des siècles de climat.',
  '/chats/races/persan/':
    'Calme et au visage aplati, le Persan paie sa morphologie : troubles respiratoires, oculaires et rénaux documentés, à connaître avant d’adopter.',
  '/chats/races/ragdoll/':
    'Le Ragdoll se relâche quand on le porte, d’où son nom de « poupée de chiffon ». Ce calme extrême interdit de le laisser sortir sans surveillance.',
  '/chats/races/sacre-de-birmanie/':
    'Les gants blancs du Sacré de Birmanie ont une histoire plus française que sacrée : un croisement Persan-Siamois de 1920, à la génétique complexe.',
  '/chats/races/siamois/':
    'Chat très vocal et sociable, le Siamois doit sa robe colourpoint à un gène sensible à la température. Son strabisme historique n’est pas un hasard.',
  '/chats/races/siberien/':
    'Race forgée par les hivers russes, le Sibérien est réputé hypoallergénique : rien ne le garantit, ni pour la race ni pour un chat donné.',

  '/chiens/races/akita-inu/':
    'Fidèle, calme et réservé, l’Akita Inu est un grand chien japonais au caractère affirmé. Sa retenue envers les inconnus est un instinct de protection.',
  '/chiens/races/american-staffordshire-terrier/':
    'Confondu à tort avec le Pit Bull, l’American Staffordshire Terrier a en France un statut légal qui dépend de son inscription au LOF.',
  '/chiens/races/bichon-frise/':
    'Chien de cour puis de cirque, le Bichon Frisé cache sous son pelage cotonneux une prédisposition marquée à la luxation de la rotule.',
  '/chiens/races/bichon-maltais/':
    'Très ancien chien de compagnie méditerranéen de 3 à 4 kg, le Bichon Maltais ne vient pas de Malte. Son long manteau blanc se brosse chaque jour.',
  '/chiens/races/border-collie/':
    'Premier au classement d’obéissance de Stanley Coren, le Border Collie a longtemps été écarté des expositions par ses éleveurs, attachés au travail.',
  '/chiens/races/bouledogue-francais/':
    'Très présent en ville, le Bouledogue Français paie sa tête plate : environ un sujet sur deux présente un syndrome respiratoire obstructif gênant.',
  '/chiens/races/bouvier-bernois/':
    'Ancien « cheval du pauvre » des fermes bernoises, le Bouvier Bernois, doux et fidèle, vit peu longtemps et connaît une forte prévalence de cancers.',
  '/chiens/races/caniche/':
    'Deuxième race la plus intelligente selon les classements comportementaux, le Caniche fut d’abord un chasseur d’eau robuste.',
  '/chiens/races/carlin/':
    'Visage plissé et queue en tire-bouchon, le Carlin est un ancien compagnon de la cour impériale chinoise, devenu emblème de la maison d’Orange-Nassau.',
  '/chiens/races/cavalier-king-charles/':
    'Recréé dans les années 1920 d’après les tableaux de Van Dyck, le Cavalier King Charles a une prévalence de maladie cardiaque très documentée.',
  '/chiens/races/cocker-americain/':
    'Séparé du Cocker Anglais quand les lignées ont trop divergé, le Cocker Américain est le plus petit chien du groupe « sportif » aux États-Unis.',
  '/chiens/races/coton-de-tulear/':
    'Petit chien blanc au poil cotonneux, le Coton de Tuléar est joyeux et facile à éduquer. Il vit bien en appartement mais supporte mal la solitude.',
  '/chiens/races/dogue-allemand/':
    'Le Dogue Allemand mesure 72 à 90 cm au garrot. Sa vie est courte, et la dilatation-torsion de l’estomac est son risque le mieux documenté.',
  '/chiens/races/epagneul-breton/':
    'Plus petit des chiens d’arrêt, l’Épagneul Breton est affectueux et exigeant : il n’accepte pas la solitude et a besoin de vraiment se dépenser.',
  '/chiens/races/golden-retriever/':
    'Excellent chien de famille, le Golden Retriever cache un risque sous-estimé : un taux de cancer parmi les plus élevés de toutes les races.',
  '/chiens/races/husky-siberien/':
    'Chien de traîneau des Tchouktches, le Husky Sibérien n’aboie presque jamais mais hurle, et son instinct de fugue égale son besoin d’exercice.',
  '/chiens/races/labrador/':
    'Très répandu pour sa polyvalence, le Labrador a une gourmandise génétiquement documentée qui l’expose particulièrement à l’obésité.',
  '/chiens/races/malinois/':
    'Choisi par les forces de l’ordre, le Malinois n’est ni agressif ni facile : cet athlète de travail a besoin d’une tâche chaque jour.',
  '/chiens/races/samoyede/':
    'Chien nordique blanc et souriant, le Samoyède est doux et très attaché à sa famille. Il demande espace, activité et brossage, et craint la chaleur.',
  '/chiens/races/shiba-inu/':
    'Petite race japonaise primitive, le Shiba Inu est propre, vif et très indépendant. Il demande de l’exercice et une éducation patiente et cohérente.',
  '/chiens/races/shih-tzu/':
    'Ancien chien favori des empereurs de Chine, le Shih Tzu est brachycéphale : une vigilance à la chaleur s’impose, derrière son air de peluche.',
  '/chiens/races/spitz-nain/':
    'Plus petit des Spitz allemands, le Spitz Nain doit une partie de sa popularité à la reine Victoria, qui a contribué à réduire sa taille.',
  '/chiens/races/springer-anglais/':
    'Chien de travail amical et docile, le Springer Anglais demande plus de deux heures d’exercice par jour et un éleveur qui dépiste ses chiens.',
  '/chiens/races/teckel/':
    'Créé pour débusquer le gibier sous terre, le Teckel doit à son corps allongé une fragilité du dos qui touche environ un sujet sur cinq.',
  '/chiens/races/terre-neuve/':
    'Géant doux, nageur et sauveteur, le Terre-Neuve demande de la place, de l’entretien et une vigilance sur les hanches et l’estomac.',
  '/chiens/races/whippet/':
    'Lévrier de taille moyenne, le Whippet est un sprinter calme et affectueux à la maison. Frileux, il a besoin de courir en sécurité.',
  '/chiens/races/yorkshire-terrier/':
    'Sous ses airs de chien miniature, le Yorkshire Terrier reste un vrai terrier : vif, courageux et bien plus casse-cou que sa taille ne le laisse penser.',

  '/guides/combien-coute-un-chat-par-mois/':
    'La taille d’un chat pèse très peu sur son budget mensuel. Ce qui compte : alimentation, litière et suivi santé, chiffrés à partir de nos fiches.',
  '/guides/combien-coute-un-chien-par-mois/':
    'Le budget mensuel d’un chien dépend d’abord de sa taille, pas de son prix d’achat. Comparatif chiffré à partir de nos fiches et coûts oubliés.',
  '/guides/cout-adoption-chien-refuge-eleveur/':
    'Identification, vaccins, stérilisation, équipement : ce qui s’ajoute au prix affiché, selon qu’on adopte en refuge ou chez un éleveur.',
  '/guides/quelle-race-de-chien-pour-un-premier-chien/':
    'Un premier chien doit surtout être prévisible. Les races qui pardonnent le plus les erreurs de débutant, et celles à éviter en premier.',
  '/guides/race-de-chat-independante/':
    'L’indépendance n’est pas de la froideur. Les races de chat adaptées à un foyer souvent absent, et ce qu’elles demandent quand même en retour.',
  '/guides/race-de-chat-pour-appartement-sans-exterieur/':
    'Les races de chat les plus adaptées à une vie 100 % intérieure, et ce qu’un appartement sans extérieur exige en enrichissement.',
  '/guides/race-de-chat-qui-s-entend-avec-un-chien/':
    'Chat et chien : tout dépend d’abord de la sociabilité du chat. Les profils les plus adaptables et la méthode d’introduction qui fait la différence.',
  '/guides/race-de-chien-de-garde-mythe-realite/':
    'Vigilance n’est pas agressivité. Ce que les « chiens de garde » exigent vraiment en éducation, en cadre légal et en responsabilité au quotidien.',
  '/guides/races-compatibles-avec-enfants/':
    'Presque toutes nos fiches indiquent « compatible enfants », sans que ce soit un feu vert uniforme : certaines races demandent une vraie vigilance.',
  '/guides/races-de-chien-brachycephales-chaleur-precautions/':
    '6 races de chien et 3 races de chat de nos fiches sont brachycéphales : leur museau court limite la régulation de la chaleur. Les précautions.',
};
