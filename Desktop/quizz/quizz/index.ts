import { text, isCancel, cancel, note } from '@clack/prompts';
import { runQuiz } from './engine';
import { UI } from './display';
import { Storage } from './storage';
import chalk from 'chalk';

async function main() {
  const DATA_PATH = './data.json';
  let keepRunning = true;

  UI.start();

  while (keepRunning) {
    const action = await UI.mainMenu();

    if (isCancel(action) || action === 'quit') {
      keepRunning = false;
      cancel(chalk.red('🚪 Déconnexion du système... À bientôt !'));
      process.exit(0);
    }

    if (action === 'play') {
      const name = await text({
        message: chalk.cyan("Identifiez-vous, aventurier :"),
        placeholder: 'Anonyme',
        validate: (value: string | undefined) => {
          if (value && value.length > 15) return `Le nom est trop long (max 15)`;
        }
      });

      if (isCancel(name)) continue;

      try {
        const file = Bun.file(DATA_PATH);
        const questions = await file.json();
        const quizData = questions.sort(() => Math.random() - 0.5).slice(0, 10);
        
        const score = await runQuiz(quizData);

        if (score !== null) {
          await Storage.saveScore(name || 'Anonyme', score);
          UI.end(score, quizData.length);
          
          await text({
            message: chalk.gray('Appuyez sur [ENTRÉE] pour revenir au menu'),
            placeholder: '...',
          });
        }
      } catch (e) {
        note(chalk.red("Erreur : Impossible de lire data.json"), '🚨 ERREUR');
      }

    // --- LOGIQUE : HIGHSCORE (Mise à jour avec getBestEntry) ---
    } else if (action === 'highscore') {
      const best = await Storage.getBestEntry();
      
      if (best) {
        // On envoie le nom ET le score à la nouvelle UI esthétique
        UI.showHighscore(best.playerName, best.score);
      } else {
        note(chalk.yellow("Aucun record enregistré. Soyez le premier !"), '🏆 INFO');
      }
      
      await text({
        message: chalk.gray('Appuyez sur [ENTRÉE] pour revenir au menu'),
        placeholder: '...',
      });

    // --- LOGIQUE : HISTORY ---
    } else if (action === 'history') {
      const history = await Storage.getHistory();
      UI.showFullHistory(history);
      
      await text({ 
        message: chalk.gray('Appuyez sur [ENTRÉE] pour continuer...'),
        placeholder: '...' 
      });
    }

    console.clear();
    UI.printBigTitle();
  }
}

main().catch((err) => {
  console.error(chalk.red("Une erreur inattendue est survenue :"), err);
  process.exit(1);
});