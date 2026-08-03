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

let jeSuisSurPlace = true; 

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
        console.error("Impossible de récupérer la réponse", erreur);
    }
}

lireReponseEnLigne();

// --- 3. LE VOTE DES AMIS ---
function verifierPari(choixDeLami) {
    zoneBoutons.style.display = 'none';

    // Scénario 1 : Ils disent OUI, et tu y es
    if (choixDeLami === true && jeSuisSurPlace === true) {
        textePrincipal.innerHTML = "Gagné !<br>Évidemment qu'on y est.";
        zoneTexte.style.backgroundColor = "#0bd160"; // Vert
    } 
    // Scénario 2 : Ils disent OUI, mais tu n'y es pas
    else if (choixDeLami === true && jeSuisSurPlace === false) {
        textePrincipal.innerHTML = "Perdu...<br>Pour une fois, on n'y est pas !";
        zoneTexte.style.backgroundColor = "#fe3535"; // Rouge
    } 
    // Scénario 3 : Ils disent NON, mais tu y es
    else if (choixDeLami === false && jeSuisSurPlace === true) {
        textePrincipal.innerHTML = "Perdu...<br>Bien sûr que si !";
        zoneTexte.style.backgroundColor = "#fe3535"; // Rouge
    } 
    // Scénario 4 : Ils disent NON, et tu n'y es pas
    else if (choixDeLami === false && jeSuisSurPlace === false) {
        textePrincipal.innerHTML = "Gagné !<br>Miracle, non.";
        zoneTexte.style.backgroundColor = "#0bd160"; // Vert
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
        
        if (motDePasse === "bg") { 
            let reponseAdmin = confirm("Es-tu chez lui aujourd'hui ? \n(OK = Oui, Annuler = Non)");
            
            jeSuisSurPlace = reponseAdmin;
            textePrincipal.innerHTML = "Mise à<br>jour<br>...";
            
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
                textePrincipal.innerHTML = "Est-ce<br>qu'ils y<br>sont<br><span id='bouton-secret'>(oui)</span>";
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
