// ToDoの追加・完了・削除・カテゴリー管理
// データはlocalStorageに保存します。

const STORAGE_KEY = 'class-todo-items-v1';
const CATEGORY_KEY = 'class-todo-categories-v1';

const DEFAULT_CATEGORIES = [
  '学校',
  '勉強',
  '部活',
  'その他'
];

const UNCATEGORIZED = '未分類';

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const categorySelect = document.getElementById('category-select');

const categoryForm = document.getElementById('category-form');
const categoryInput = document.getElementById('category-input');
const categoryMessage = document.getElementById('category-message');

const sortSelect = document.getElementById('sort-select');
const groups = document.getElementById('todo-groups');
const emptyMessage = document.getElementById('empty-message');

let todos = loadTodos();
let categories = loadCategories();

// 既存データのカテゴリーを補完する
todos.forEach(todo => {
  if (!todo.category) {
    todo.category = UNCATEGORIZED;
  }

  if (!categories.includes(todo.category)) {
    categories.push(todo.category);
  }
});

saveData();
render();

// ToDoの追加
form.addEventListener('submit', event => {
  event.preventDefault();

  const text = input.value.trim();
  const category = categorySelect.value;

  if (!text) return;

  todos.push({
    id: createId(),
    text: text,
    category: category,
    completed: false
  });

  input.value = '';

  saveAndRender();
  input.focus();
});

// カテゴリーの追加
categoryForm.addEventListener('submit', event => {
  event.preventDefault();

  const name = categoryInput.value.trim();

  if (!name) return;

  if (categories.includes(name)) {
    categoryMessage.textContent = 'このカテゴリーはすでに存在します。';
    categoryMessage.className = 'message error-message';
    return;
  }

  categories.push(name);

  categoryInput.value = '';
  categoryMessage.textContent = 'カテゴリーを追加しました！';
  categoryMessage.className = 'message success-message';

  saveAndRender();

  // 新しく追加したカテゴリーを選択
  categorySelect.value = name;
  categoryInput.focus();
});

// 並び替え
sortSelect.addEventListener('change', () => {
  render();
});

// IDを作成する
function createId() {
  if (crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return Date.now().toString() + Math.random().toString(36).slice(2);
}

// ToDoの読み込み
function loadTodos() {
  try {
    const stored = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || '[]'
    );

    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

// カテゴリーの読み込み
function loadCategories() {
  try {
    const stored = JSON.parse(
      localStorage.getItem(CATEGORY_KEY) || 'null'
    );

    if (Array.isArray(stored)) {
      return [...new Set([
        ...DEFAULT_CATEGORIES,
        ...stored
      ])];
    }
  } catch {
    // 保存データが読み込めない場合は初期カテゴリーを使う
  }

  return [...DEFAULT_CATEGORIES];
}

// データの保存
function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  localStorage.setItem(CATEGORY_KEY, JSON.stringify(categories));
}

// 保存して画面を更新
function saveAndRender() {
  saveData();
  render();
}

// カテゴリー選択欄の更新
function renderCategorySelect() {
  const previousValue = categorySelect.value;

  categorySelect.replaceChildren();

  categories.forEach(category => {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;

    categorySelect.append(option);
  });

  if (categories.includes(previousValue)) {
    categorySelect.value = previousValue;
  }
}

// ToDoの並び替え
function sortTodos(items) {
  const sorted = [...items];
  const sortType = sortSelect.value;

  if (sortType === 'name') {
    sorted.sort((a, b) =>
      a.text.localeCompare(b.text, 'ja')
    );
  }

  if (sortType === 'incomplete') {
    sorted.sort((a, b) =>
      Number(a.completed) - Number(b.completed)
    );
  }

  return sorted;
}

// ToDo一覧の表示
function render() {
  renderCategorySelect();

  groups.replaceChildren();

  const totalCount = todos.length;

  emptyMessage.hidden = totalCount > 0;

  categories.forEach(category => {
    const categoryTodos = sortTodos(
      todos.filter(todo => todo.category === category)
    );

    // カテゴリーごとの枠
    const section = document.createElement('section');
    section.className = 'category-section';

    // カテゴリー見出し
    const heading = document.createElement('div');
    heading.className = 'category-heading';

    const title = document.createElement('h3');
    title.textContent = category;

    const count = document.createElement('span');
    count.className = 'task-count';
    count.textContent = `${categoryTodos.length} 件`;

    heading.append(title, count);

    // ToDo一覧
    const list = document.createElement('ul');
    list.className = 'todo-list';

    if (categoryTodos.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'category-empty';
      empty.textContent = 'このカテゴリーにはToDoがありません。';
      list.append(empty);
    }

    categoryTodos.forEach(todo => {
      const item = document.createElement('li');

      item.className = 'todo-item';

      if (todo.completed) {
        item.classList.add('completed');
      }

      // 完了チェックボックス
      const check = document.createElement('input');
      check.type = 'checkbox';
      check.checked = Boolean(todo.completed);

      check.className = 'todo-check';
      check.setAttribute(
        'aria-label',
        todo.text + 'を完了にする'
      );

      check.addEventListener('change', () => {
        todo.completed = check.checked;
        saveAndRender();
      });

      // ToDoの文字
      const text = document.createElement('span');
      text.className = 'todo-text';
      text.textContent = todo.text;

      // 削除ボタン
      const deleteButton = document.createElement('button');
      deleteButton.type = 'button';
      deleteButton.className = 'delete-button';
      deleteButton.textContent = '削除';

      deleteButton.setAttribute(
        'aria-label',
        todo.text + 'を削除'
      );

      deleteButton.addEventListener('click', () => {
        todos = todos.filter(
          item => item.id !== todo.id
        );

        saveAndRender();
      });

      item.append(check, text, deleteButton);
      list.append(item);
    });

    section.append(heading, list);
    groups.append(section);
  });
}
