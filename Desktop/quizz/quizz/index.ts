import { isCancel, cancel, note } from '@clack/prompts';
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
      try {
        const file = Bun.file(DATA_PATH);
        const questions = await file.json();
        const quizData = questions.sort(() => Math.random() - 0.5).slice(0, 10);
        
        // runQuiz gère maintenant le pseudo et le timer
        const score = await runQuiz(quizData);

        if (score !== null) {
          // On utilise "Aventurier" comme pseudo pour le stockage
          await Storage.saveScore('Aventurier', score);
          UI.end(score, quizData.length);
          
          await runQuizPrompt(); // Appuyez sur ENTREE pour revenir au menu
        }
      } catch (e) {
        note(chalk.red("Erreur : Impossible de lire data.json"), '🚨 ERREUR');
      }

    // --- LOGIQUE : HIGHSCORE ---
    } else if (action === 'highscore') {
      const best = await Storage.getBestEntry();
      
      if (best) {
        UI.showHighscore(best.playerName, best.score);
      } else {
        note(chalk.yellow("Aucun record enregistré. Soyez le premier !"), '🏆 INFO');
      }
      
      await runQuizPrompt();
    
    // --- LOGIQUE : HISTORY ---
    } else if (action === 'history') {
      const history = await Storage.getHistory();
      UI.showFullHistory(history);
      
      await runQuizPrompt();
    }

    console.clear();
    UI.printBigTitle();
  }
}

// Petite fonction pour attendre l'ENTRÉE du joueur
async function runQuizPrompt() {
  await new Promise<void>((resolve) => {
    process.stdout.write(chalk.gray('Appuyez sur [ENTRÉE] pour continuer...'));
    process.stdin.once('data', () => resolve());
  });
}

main().catch((err) => {
  console.error(chalk.red("Une erreur inattendue est survenue :"), err);
  process.exit(1);
});
