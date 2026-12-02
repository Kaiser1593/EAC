/* Réglages de l'association : à modifier ici, sans toucher au reste du site. */
window.EAC = {
  email: "entraidetculture@gmail.com",          // adresse qui reçoit les adhésions et les messages
  helloassoActif: false,                 // passez à true quand les paiements sont activés sur HelloAsso : le bouton remplace alors le message « bientôt disponible »
  helloasso: "https://www.helloasso.com/associations/entr-aide-et-culture/formulaires/1",                         // lien de votre formulaire de don HelloAsso (https://www.helloasso.com/associations/.../formulaires/...) : affiche le bouton « Donner par carte » (vide : bouton masqué)
  paypal: "",                           // nom PayPal.Me (ex. "entraidetculture") ou lien complet paypal.me/... : affiche un bouton « Donner via PayPal » (vide : bouton masqué)
  adhesions: { famille: 60, benevole: 0, adherent: 20 }, // montants annuels en euros
  emailjs: { serviceId: "service_b210mza", templateId: "template_q6he44g", publicKey: "bRAIPsWgDrACPPyw6" }, // envoi direct des adhésions via EmailJS (vide : le formulaire ouvre la messagerie du visiteur)
  reseaux: { facebook: "https://www.facebook.com/groups/327072352258236/?locale=fr_FR", instagram: "https://www.instagram.com/entr_aide_et_culture/" }, // liens des pages de l'association (vide : icône masquée)
};
