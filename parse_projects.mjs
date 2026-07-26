import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const projectsDir = path.join(__dirname, 'public/projects');
const outputJson = path.join(__dirname, 'src/data/projects.json');
const projects = [];

const dirs = fs.readdirSync(projectsDir).filter(f => fs.statSync(path.join(projectsDir, f)).isDirectory());

const arabicNumerals = ["١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩", "١٠", "١١"];

dirs.forEach((dir, index) => {
  const dirPath = path.join(projectsDir, dir);
  const descPath = path.join(dirPath, 'description.txt');
  
  if (fs.existsSync(descPath)) {
    const content = fs.readFileSync(descPath, 'utf8');
    const lines = content.split('\n').map(l => l.trim());
    
    let name = dir;
    let date = '';
    let services = '';
    let description = '';
    
    let isDesc = false;
    for (let line of lines) {
      if (line.startsWith('Project:')) name = line.replace('Project:', '').trim();
      else if (line.startsWith('Date:')) date = line.replace('Date:', '').trim();
      else if (line.startsWith('Services:')) services = line.replace('Services:', '').trim();
      else if (line.startsWith('Description:')) isDesc = true;
      else if (isDesc && line) {
        description += line + ' ';
      }
    }
    
    const files = fs.readdirSync(dirPath).filter(f => /\.(png|jpe?g|webp|svg|mp4)$/i.test(f));
    files.sort((a, b) => {
      const numA = parseInt(a.split('.')[0]) || 999;
      const numB = parseInt(b.split('.')[0]) || 999;
      return numA - numB;
    });
    
    const images = files.map(f => `/projects/${dir}/${f}`);
    
    projects.push({
      id: dir,
      name,
      date,
      services,
      description: description.trim(),
      images,
      numeral: arabicNumerals[index] || ""
    });
  }
});

fs.mkdirSync(path.dirname(outputJson), { recursive: true });
fs.writeFileSync(outputJson, JSON.stringify(projects, null, 2));
console.log('Generated projects.json');
