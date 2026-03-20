import chalk from 'chalk'
import { exec } from 'child_process'

console.log(chalk.blue('🩺 Starte Permissions Health-Check'))

exec('npm run permissions:lint', (err) => {

if (err) {
console.log(chalk.red('❌ Lint fehlgeschlagen'))
process.exit(1)
}

exec('npm run permissions:diff', (err2) => {

if (err2) {
console.log(chalk.red('❌ Diff fehlgeschlagen'))
process.exit(1)
}

console.log(chalk.green('✅ Permissions System gesund'))
process.exit(0)

})

})