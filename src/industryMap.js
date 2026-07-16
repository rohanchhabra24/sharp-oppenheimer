/**
 * Industry Map — accordion interaction for .industry-node elements.
 *
 * Only one node can be active at a time. Activating a node adds a brief
 * 'collapse-flash' class for a CSS transition pulse.
 */

let nodes = [];
let handleClick = null;
let handleKeydown = null;

function toggle(node) {
  const isAlreadyActive = node.classList.contains('active');

  // Collapse all
  nodes.forEach((n) => n.classList.remove('active'));

  if (!isAlreadyActive) {
    node.classList.add('active');

    // Brief flash for visual feedback
    node.classList.add('collapse-flash');
    setTimeout(() => {
      node.classList.remove('collapse-flash');
    }, 300);
  }
}

export function initIndustryMap() {
  nodes = Array.from(document.querySelectorAll('.industry-node'));
  if (!nodes.length) return;

  handleClick = (e) => {
    const node = e.currentTarget;
    toggle(node);
  };

  handleKeydown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggle(e.currentTarget);
    }
  };

  nodes.forEach((node) => {
    node.setAttribute('tabindex', '0');
    node.setAttribute('role', 'button');
    node.addEventListener('click', handleClick);
    node.addEventListener('keydown', handleKeydown);
  });
}

export function disposeIndustryMap() {
  nodes.forEach((node) => {
    node.removeEventListener('click', handleClick);
    node.removeEventListener('keydown', handleKeydown);
  });
  nodes = [];
  handleClick = null;
  handleKeydown = null;
}
