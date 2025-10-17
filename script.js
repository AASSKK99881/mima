// 获取DOM元素
const passwordInput = document.getElementById("password");
const lengthSlider = document.getElementById("length");
const lengthDisplay = document.getElementById("length-value");
const uppercaseCheckbox = document.getElementById("uppercase");
const lowercaseCheckbox = document.getElementById("lowercase");
const numbersCheckbox = document.getElementById("numbers");
const symbolsCheckbox = document.getElementById("symbols");
const generateButton = document.getElementById("generate-btn");
const copyButton = document.getElementById("copy-btn");
const strengthBar = document.querySelector(".strength-bar");
const strengthLabel = document.getElementById("strength-label");

// 字符集定义
const uppercaseLetters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const lowercaseLetters = "abcdefghijklmnopqrstuvwxyz";
const numberCharacters = "0123456789";
const symbolCharacters = "!@#$%^&*()-_=+[]{}|;:,.<>?/";

// 同步显示密码长度
lengthSlider.addEventListener("input", () => {
  lengthDisplay.textContent = lengthSlider.value;
});

// 生成密码按钮事件
generateButton.addEventListener("click", makePassword);

// 生成密码函数
function makePassword() {
  const length = Number(lengthSlider.value);
  const includeUppercase = uppercaseCheckbox.checked;
  const includeLowercase = lowercaseCheckbox.checked;
  const includeNumbers = numbersCheckbox.checked;
  const includeSymbols = symbolsCheckbox.checked;

  // 验证至少选择一种字符类型
  if (!includeUppercase && !includeLowercase && !includeNumbers && !includeSymbols) {
    alert("请至少选择一种字符类型");
    return;
  }

  // 计算选中的字符类型数量
  const checkedTypes = [includeUppercase, includeLowercase, includeNumbers, includeSymbols].filter(Boolean).length;
  
  // 确保密码长度不小于选中的字符类型数量
  if (length < checkedTypes) {
    alert(`密码长度不能小于 ${checkedTypes}（您选择了${checkedTypes}种字符类型）`);
    return;
  }

  // 生成密码并显示
  const newPassword = createRandomPassword(
    length,
    includeUppercase,
    includeLowercase,
    includeNumbers,
    includeSymbols
  );
  passwordInput.value = newPassword;
  
  // 更新密码强度指示
  updateStrengthMeter(newPassword);
}

// 随机密码生成逻辑（确保每种选中类型至少出现一次）
function createRandomPassword(
  length,
  includeUppercase,
  includeLowercase,
  includeNumbers,
  includeSymbols
) {
  let allCharacters = "";
  const requiredChars = [];
  
  // 根据选择的选项构建字符集并收集必需字符
  if (includeUppercase) {
    allCharacters += uppercaseLetters;
    // 从大写字母中随机选一个作为必需字符
    requiredChars.push(uppercaseLetters[Math.floor(Math.random() * uppercaseLetters.length)]);
  }
  if (includeLowercase) {
    allCharacters += lowercaseLetters;
    // 从小写字母中随机选一个作为必需字符
    requiredChars.push(lowercaseLetters[Math.floor(Math.random() * lowercaseLetters.length)]);
  }
  if (includeNumbers) {
    allCharacters += numberCharacters;
    // 从数字中随机选一个作为必需字符
    requiredChars.push(numberCharacters[Math.floor(Math.random() * numberCharacters.length)]);
  }
  if (includeSymbols) {
    allCharacters += symbolCharacters;
    // 从符号中随机选一个作为必需字符
    requiredChars.push(symbolCharacters[Math.floor(Math.random() * symbolCharacters.length)]);
  }

  // 生成剩余的随机字符
  const remainingLength = length - requiredChars.length;
  let remainingChars = "";
  for (let i = 0; i < remainingLength; i++) {
    const randomIndex = Math.floor(Math.random() * allCharacters.length);
    remainingChars += allCharacters[randomIndex];
  }

  // 合并必需字符和剩余字符，并打乱顺序
  const passwordArray = [...requiredChars, ...remainingChars.split('')];
  shuffleArray(passwordArray);
  
  return passwordArray.join('');
}

// 数组打乱函数（Fisher-Yates 洗牌算法）
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

// 更新密码强度指示
function updateStrengthMeter(password) {
  const passwordLength = password.length;
  
  // 检测密码包含的字符类型
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumbers = /[0-9]/.test(password);
  const hasSymbols = /[!@#$%^&*()-_=+[\]{}|;:,.<>?]/.test(password);

  // 计算强度分数
  let strengthScore = 0;
  strengthScore += Math.min(passwordLength * 2, 40); // 长度最多贡献40分

  // 每种字符类型贡献15分
  if (hasUppercase) strengthScore += 15;
  if (hasLowercase) strengthScore += 15;
  if (hasNumbers) strengthScore += 15;
  if (hasSymbols) strengthScore += 15;

  // 短密码强度上限
  if (passwordLength < 8) {
    strengthScore = Math.min(strengthScore, 40);
  }

  // 确保分数在5-100之间
  const safeScore = Math.max(5, Math.min(100, strengthScore));
  strengthBar.style.width = safeScore + "%";

  // 设置强度文本和颜色
  let strengthLabelText = "";
  let barColor = "";

  if (strengthScore < 40) {
    barColor = "#fc8181"; // 红色 - 弱
    strengthLabelText = "弱";
  } else if (strengthScore < 70) {
    barColor = "#fbd38d"; // 黄色 - 中等
    strengthLabelText = "中等";
  } else {
    barColor = "#68d391"; // 绿色 - 强
    strengthLabelText = "强";
  }

  strengthBar.style.backgroundColor = barColor;
  strengthLabel.textContent = strengthLabelText;
}

// 复制密码功能
copyButton.addEventListener("click", () => {
  if (!passwordInput.value) return;

  // 复制到剪贴板
  navigator.clipboard
    .writeText(passwordInput.value)
    .then(() => showCopySuccess())
    .catch((error) => alert("复制失败: " + error));
});

// 显示复制成功状态
function showCopySuccess() {
  // 更改图标和颜色
  copyButton.innerHTML = '<i class="fas fa-check"></i>';
  copyButton.style.color = "#48bb78";

  // 1.5秒后恢复原状
  setTimeout(() => {
    copyButton.innerHTML = '<i class="far fa-copy"></i>';
    copyButton.style.color = "";
  }, 1500);
}

// 页面加载时生成初始密码
window.addEventListener("DOMContentLoaded", makePassword);