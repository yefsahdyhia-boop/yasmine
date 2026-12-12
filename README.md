# yasmine
Pendant que Claude travaille, l'interface se fait discrète : la barre au-dessus du champ de saisie et la ligne d'état affichent « Claude travaille… », et les lignes d'outils (étapes) sont masquées jusqu'à la fin de la tâche. À la fin, un toast et une notification native annoncent que Claude a terminé, puis les étapes réapparaissent. Commandes : `/discret on`, `/discret off`, `/discret` pour l'état. ctrl+o affiche le détail à tout moment.

## Installation

À l'invite d'une session Claude Code :

```
/plugin install yasmine --marketplace yefsahdyhia-boop/yasmine
```

Depuis un terminal :

```bash
claude plugin install yasmine --marketplace yefsahdyhia-boop/yasmine
```

Répondez `y` pour ajouter le catalogue, puis choisissez une portée.

## Utilisation

- `/discret on` : active le mode discret
- `/discret off` : le désactive
- `/discret` : affiche l'état
