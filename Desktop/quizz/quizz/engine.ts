import { select, spinner, isCancel, text } from '@clack/prompts';
import chalk from 'chalk';
import type { Question } from './types';

export async function runQuiz(questions: Question[]): Promise<number | null> {
    let score = 0;

    // 🟢 Étape 1 : demander le pseudo du joueur
    let playerName = await text({
        message: 'Identifiez-vous, aventurier :',
        placeholder: 'Votre nom'
    });
    // Si l'utilisateur annule ou autre type, on met "Aventurier"
    if (typeof playerName !== 'string') playerName = 'Aventurier';

    console.log(`\nBienvenue, ${playerName} ! Que le quiz commence !\n`);

    for (let i = 0; i < questions.length; i++) {
        const q: Question | undefined = questions[i];
        if (!q) {
            console.error('Question not found');
            return null;
        }

        // 🟢 Étape 2 : afficher la question
        const header = chalk.bgBlue.white(` QUESTION ${i + 1}/${questions.length} `);
        console.log(`\n${header}`);

        // 🟢 Étape 3 : Timer de 15 secondes par question
        let answered = false;

        const timer = setTimeout(() => {
            if (!answered) {
                console.log(chalk.red('\n⏰ Temps écoulé ! Question ratée.'));
            }
        }, 15000);

        // 🟢 Étape 4 : récupérer la réponse via select
        const rawAnswer = await select({
            message: chalk.white.bold(q.question),
            options: q.options.map(o => ({ value: o, label: o })),
        });

        answered = true;
        clearTimeout(timer);

        // Transformer rawAnswer en string | null pour TS
        const answer: string | null = typeof rawAnswer === 'string' ? rawAnswer : null;

        if (isCancel(answer) || answer === null) {
            console.log(chalk.red(`❌ ${playerName}, vous avez passé cette question.`));
            continue; // passe à la question suivante
        }

        // 🟢 Étape 5 : Vérifier la réponse et afficher le message personnalisé
        if (answer === q.answer) {
            score++;
            console.log(chalk.green(`✨ Bravo ${playerName} ! Correct !`));
        } else {
            console.log(chalk.red(`❌ Oups ${playerName}, ce n’est pas la bonne réponse. C'était: ${chalk.bold(q.answer)}`));
        }

        // 🟢 Étape 6 : Afficher progression et score intermédiaire
        const progress = Math.round(((i + 1) / questions.length) * 100);
        console.log(chalk.blue(`Progression : ${i + 1}/${questions.length} (${progress}%)`));
        console.log(`Score actuel : ${score}\n`);
    }

    // 🟢 Étape 7 : Spinner final
    const s = spinner();
    s.start(`${playerName}, analyse de vos performances...`);
    await new Promise(r => setTimeout(r, 1500));
    s.stop('Analyse terminée !');

    return score;
}
