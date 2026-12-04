interface TrieNode {
  children: Map<string, TrieNode>;
  word?: string;
}

export class Trie {
  private root: TrieNode = { children: new Map() };

  insert(word: string): void {
    if (!word.trim()) throw new TypeError("Trie words cannot be empty");
    let node = this.root;
    for (const character of word.toLocaleLowerCase()) {
      let child = node.children.get(character);
      if (!child) {
        child = { children: new Map() };
        node.children.set(character, child);
      }
      node = child;
    }
    node.word = word;
  }

  search(prefix: string): string[] {
    let node = this.root;
    for (const character of prefix.toLocaleLowerCase()) {
      const child = node.children.get(character);
      if (!child) return [];
      node = child;
    }

    const matches: string[] = [];
    const visit = (current: TrieNode) => {
      if (current.word !== undefined) matches.push(current.word);
      for (const child of current.children.values()) visit(child);
    };
    visit(node);
    return matches;
  }
}