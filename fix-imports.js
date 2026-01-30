/**
 * 버전이 명시된 import 문을 일반 import로 변환하는 스크립트
 * 사용법: node fix-imports.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 버전 패턴 매칭 정규식
const versionedImportPattern = /from ['"]([^'"]+)@[\d.]+['"]/g;

// 처리할 파일 확장자
const fileExtensions = ['.tsx', '.ts', '.jsx', '.js'];

// 제외할 디렉토리
const excludeDirs = ['node_modules', 'dist', '.git'];

/**
 * 디렉토리를 재귀적으로 탐색하여 파일 목록 반환
 */
function getAllFiles(dirPath, arrayOfFiles = []) {
  const files = fs.readdirSync(dirPath);

  files.forEach((file) => {
    const filePath = path.join(dirPath, file);
    
    if (fs.statSync(filePath).isDirectory()) {
      if (!excludeDirs.includes(file)) {
        arrayOfFiles = getAllFiles(filePath, arrayOfFiles);
      }
    } else {
      const ext = path.extname(file);
      if (fileExtensions.includes(ext)) {
        arrayOfFiles.push(filePath);
      }
    }
  });

  return arrayOfFiles;
}

/**
 * 파일의 import 문을 수정
 */
function fixImportsInFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;

  const newContent = content.replace(versionedImportPattern, (match, packageName) => {
    modified = true;
    return `from '${packageName}'`;
  });

  if (modified) {
    fs.writeFileSync(filePath, newContent, 'utf8');
    console.log(`✅ Fixed: ${path.relative(__dirname, filePath)}`);
    return true;
  }

  return false;
}

/**
 * 메인 실행 함수
 */
function main() {
  console.log('🔍 Searching for files with versioned imports...\n');

  const allFiles = getAllFiles(__dirname);
  let fixedCount = 0;

  allFiles.forEach((file) => {
    if (fixImportsInFile(file)) {
      fixedCount++;
    }
  });

  console.log(`\n✨ Done! Fixed ${fixedCount} file(s).`);
  console.log('\n📦 Next steps:');
  console.log('   1. Run: npm install');
  console.log('   2. Run: npm run dev');
}

// 스크립트 실행
main();
