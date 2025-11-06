# Documentation Sécurité

## Implémentation des Contrôles de Sécurité

### 1. Authentification et Autorisation

**Authentification JWT**
- Tokens d'accès avec expiration de 2 heures
- Payload contient l'ID utilisateur et le rôle
- Middleware de vérification de token sécurisé
- Tokens requis pour les endpoints protégés

**Contrôle d'Accès Basé sur les Rôles (RBAC)**
- Deux rôles : `user` et `admin`
- Validation de propriété des ressources
- Opérations admin clairement définies
- Vérification granulaire des permissions

### 2. Sécurité des Mots de Passe

**Hachage BCrypt**
- Nombre de rounds de salt : 10
- Hachage automatique des mots de passe à la création
- Comparaison sécurisée des mots de passe
- Mots de passe jamais exposés dans les réponses API

### 3. Validation et Nettoyage des Entrées

**Express Validator**
- Validation du format email
- Exigences de longueur de mot de passe (minimum 8 caractères)
- Limites de longueur de chaîne appliquées
- Validation des types de données
- Nettoyage HTML et suppression des espaces

### 4. Limitation de Débit

**Limitation Globale de Débit**
- 100 requêtes par minute par IP
- Appliquée à tous les endpoints

**Limitation de Débit d'Authentification**
- 10 tentatives de connexion par 15 minutes par IP
- Prévient les attaques par force brute
- Compteur qui ignore les requêtes réussies

### 5. Configuration CORS

**Origines Restreintes**
- Liste autorisée : `http://localhost:5173` uniquement
- Credentials désactivés pour la sécurité
- Gestion des requêtes preflight

### 6. En-têtes de Sécurité HTTP

**Middleware Helmet**
- Content Security Policy
- X-Frame-Options
- X-Content-Type-Options
- Strict-Transport-Security
- X-XSS-Protection

### 7. Gestion des Erreurs

**Messages d'Erreur Sécurisés**
- Messages d'erreur génériques en production
- Aucune stack trace exposée en production
- Erreurs détaillées uniquement en développement
- Format de réponse d'erreur cohérent

### 8. Journalisation des Requêtes

**Journalisation Morgan**
- Format de log combiné
- Toutes les requêtes HTTP journalisées
- Piste d'audit pour la surveillance sécuritaire

### 9. Sécurité de la Base de Données

**Configuration Mongoose**
- Mode de requête strict activé
- Nettoyage des entrées au niveau du schéma
- Contraintes uniques sur les champs sensibles
- Indexation appropriée pour les performances

## Étapes de Vérification Manuelle de la Sécurité

### 1. Test d'Authentification

**Test de Validation du Token JWT**
```bash
# Test sans token
curl http://localhost:3000/api/recipes -X POST
# Attendu : 401 Unauthorized

# Test avec token invalide
curl -H "Authorization: Bearer invalid_token" http://localhost:3000/api/recipes -X POST
# Attendu : 401 Invalid access token

# Test avec token expiré
curl -H "Authorization: Bearer EXPIRED_TOKEN" http://localhost:3000/api/recipes -X POST
# Attendu : 401 Invalid access token
```

### 2. Contrôle d'Accès Basé sur les Rôles

**Test des Endpoints Réservés aux Admins**
```bash
# Connexion en tant qu'utilisateur normal
curl -X POST http://localhost:3000/api/auth/login \
  -d '{"email":"user@example.com","password":"password123"}' \
  -H "Content-Type: application/json"

# Essayer de supprimer une recette (admin uniquement)
curl -X DELETE http://localhost:3000/api/recipes/RECIPE_ID \
  -H "Authorization: Bearer USER_TOKEN"
# Attendu : 403 Insufficient permissions
```

### 3. Vérification de la Limitation de Débit

**Test de Limitation de Débit d'Authentification**
```bash
# Faire 11 requêtes de connexion rapides avec mauvais mot de passe
for i in {1..11}; do
  curl -X POST http://localhost:3000/api/auth/login \
    -d '{"email":"user@example.com","password":"wrong"}' \
    -H "Content-Type: application/json"
done
# Attendu : La 11ème requête retourne 429 Too Many Requests
```

**Test de Limitation Globale de Débit**
```bash
# Faire 101 requêtes rapides vers n'importe quel endpoint
for i in {1..101}; do
  curl http://localhost:3000/api/status
done
# Attendu : La 101ème requête retourne 429 Too Many Requests
```

### 4. Test de Validation des Entrées

**Test de Validation Email**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -d '{"email":"invalid-email","password":"password123","name":"Test"}' \
  -H "Content-Type: application/json"
# Attendu : 422 Validation failed
```

**Test des Exigences de Mot de Passe**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -d '{"email":"test@example.com","password":"short","name":"Test"}' \
  -H "Content-Type: application/json"
# Attendu : 422 Password must be at least 8 characters
```

### 5. Test de la Politique CORS

**Test d'Origine Non Autorisée**
```bash
curl -H "Origin: http://malicious-site.com" \
  -H "Access-Control-Request-Method: POST" \
  -X OPTIONS http://localhost:3000/api/status
# Attendu : Les en-têtes CORS ne devraient pas autoriser l'origine
```

### 6. Prévention des Injections SQL

**Test d'Injection NoSQL**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -d '{"email":{"$ne":null},"password":{"$ne":null}}' \
  -H "Content-Type: application/json"
# Attendu : 422 Validation failed (format email invalide)
```

### 7. Exposition du Hash de Mot de Passe

**Vérifier que le Mot de Passe n'est Jamais Retourné**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -d '{"email":"test@example.com","password":"password123","name":"Test"}' \
  -H "Content-Type: application/json"
# Attendu : La réponse ne devrait pas contenir le champ password
```

### 8. Divulgation d'Informations d'Erreur

**Test de Sécurité des Messages d'Erreur**
```bash
# En environnement de production
curl http://localhost:3000/api/nonexistent
# Attendu : Message d'erreur générique sans stack trace

# Test avec ObjectId MongoDB invalide
curl http://localhost:3000/api/recipes/invalid_id
# Attendu : 400 Invalid resource ID (sans détails MongoDB)
```

## Liste de Contrôle Sécuritaire

- [ ] Les tokens JWT expirent correctement (2 heures)
- [ ] Les mots de passe sont hachés avec bcrypt
- [ ] La limitation de débit est active et appliquée
- [ ] CORS est restreint aux origines autorisées
- [ ] La validation des entrées prévient les attaques par injection
- [ ] Les messages d'erreur ne divulguent pas d'informations sensibles
- [ ] Les opérations admin nécessitent le rôle admin
- [ ] L'authentification est requise pour les routes protégées
- [ ] Les hash de mots de passe ne sont jamais exposés dans les réponses
- [ ] Les en-têtes de sécurité sont présents dans les réponses
- [ ] La journalisation des requêtes est activée pour les pistes d'audit
- [ ] Les requêtes de base de données sont paramétrées/échappées

## Améliorations Recommandées pour la Production

1. **Application HTTPS** : Déployer avec des certificats SSL/TLS
2. **Secrets d'Environnement** : Utiliser une gestion sécurisée des secrets
3. **Connexion Base de Données** : Utiliser MongoDB authentifié avec SSL
4. **Documentation API** : Considérer les en-têtes de limite de débit dans les réponses
5. **Surveillance** : Implémenter la surveillance des événements de sécurité
6. **Stratégie de Sauvegarde** : Sauvegardes régulières chiffrées de la base de données
7. **Mises à Jour des Dépendances** : Scanner régulièrement les vulnérabilités de sécurité
