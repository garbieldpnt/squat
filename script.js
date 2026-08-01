// On récupère les éléments de la page
const btnOui = document.getElementById('btn-oui');
const btnNon = document.getElementById('btn-non');
const textePrincipal = document.getElementById('texte-principal');
const zoneTexte = document.getElementById('zone-texte');
const zoneBoutons = document.getElementById('zone-boutons');
const boutonSecret = document.getElementById('bouton-secret');

// --- 1. CONFIGURATION JSONBIN ---
// Remplacer ces deux lignes par tes informations !
const BIN_ID = '6a6e0cf7da38895dfeace3c8'; 
const API_KEY = '$2a$10$myg6nIATOqI3DhJ4NxDIceEfAkGI6sVUEYJ/J3t4nEi5vExosezWy'; 

let jeSuisSurPlace = true; // Valeur de sécurité par défaut

// --- 2. LECTURE DEPUIS INTERNET AU CHARGEMENT ---
async function lireReponseEnLigne() {
    try {
        const reponse = await fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}/latest`, {
            method: 'GET',
            headers: {
                'X-Master-Key': API_KEY 
            }
        });
        const data = await reponse.json();
        jeSuisSurPlace = data.record.jeSuisSurPlace;
    } catch (erreur) {
        console.error("Impossible de récupérer la réponse, on garde la valeur par défaut", erreur);
    }
}

// On lance la lecture dès que le script charge
lireReponseEnLigne();

// --- 3. LE VOTE DES AMIS ---
function verifierPari(choixDeLami) {
    zoneBoutons.style.display = 'none';

    if (choixDeLami === jeSuisSurPlace) {
        textePrincipal.innerHTML = "Gagné !";
        zoneTexte.style.backgroundColor = "#0bd160"; 
    } else {
        textePrincipal.innerHTML = "Perdu...";
        zoneTexte.style.backgroundColor = "#fe3535"; 
    }

    // Le compte à rebours de 10 secondes
    setTimeout(function() {
        window.location.reload();
    }, 10000);
}

btnOui.addEventListener('click', function() { verifierPari(true); });
btnNon.addEventListener('click', function() { verifierPari(false); });


// --- 4. L'ACCÈS SECRET (ADMIN) AVEC SAUVEGARDE EN LIGNE ---
let compteClics = 0;

boutonSecret.addEventListener('click', async function(event) {
    event.stopPropagation(); 
    compteClics++;

    if (compteClics === 5) {
        compteClics = 0; 
        
        let motDePasse = prompt("Mot de passe administrateur :");
        
        if (motDePasse === "kérotte") { 
            let reponseAdmin = confirm("Es-tu chez lui aujourd'hui ? \n(OK = Oui, Annuler = Non)");
            
            // On met à jour la variable localement
            jeSuisSurPlace = reponseAdmin;
            
            // On prévient que ça va charger (car ça prend une seconde d'envoyer sur internet)
            textePrincipal.innerHTML = "Mise à<br>jour<br>...";
            
            // On envoie la nouvelle vérité à JSONBin
            try {
                await fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Master-Key': API_KEY
                    },
                    body: JSON.stringify({ jeSuisSurPlace: jeSuisSurPlace })
                });
                
                alert("La réponse du jour a été enregistrée en ligne avec succès !");
                // On remet le texte normal
                textePrincipal.innerHTML = "Est-ce<br>qu'ils y<br>sont<br><span id='bouton-secret'>(oui)</span>";
                
                // Il faut relancer l'écouteur secret car on vient d'écraser le <span> HTML
                document.getElementById('bouton-secret').addEventListener('click', arguments.callee);

            } catch (erreur) {
                alert("Erreur de connexion, la mise à jour a échoué.");
            }
        } else if (motDePasse !== null) {
            alert("Mauvais mot de passe !");
        }
    }
    
    setTimeout(function() {
        compteClics = 0;
    }, 2000);
});
