import { motion, useReducedMotion } from 'motion/react';
import type { KnowledgeEdge, KnowledgeNode } from '../types';

type KnowledgeGraphProps = {
  edges: KnowledgeEdge[];
  nodes: KnowledgeNode[];
  compact?: boolean;
};

type PositionedNode = KnowledgeNode & {
  x: number;
  y: number;
};

function positionNodes(nodes: KnowledgeNode[], compact: boolean): PositionedNode[] {
  const postNodes = nodes.filter((node) => node.type === 'post');
  const tagNodes = nodes.filter((node) => node.type === 'tag');
  const centerX = 50;
  const centerY = compact ? 48 : 50;
  const postRadius = compact ? 25 : 28;
  const tagRadius = compact ? 40 : 43;

  return [
    ...postNodes.map((node, index) => {
      const angle = (Math.PI * 2 * index) / Math.max(postNodes.length, 1) - Math.PI / 2;
      return {
        ...node,
        x: centerX + Math.cos(angle) * postRadius,
        y: centerY + Math.sin(angle) * postRadius,
      };
    }),
    ...tagNodes.map((node, index) => {
      const angle = (Math.PI * 2 * index) / Math.max(tagNodes.length, 1) + Math.PI / 8;
      return {
        ...node,
        x: centerX + Math.cos(angle) * tagRadius,
        y: centerY + Math.sin(angle) * tagRadius,
      };
    }),
  ];
}

export function KnowledgeGraph({ edges, nodes, compact = false }: KnowledgeGraphProps) {
  const reduceMotion = useReducedMotion();
  const positionedNodes = positionNodes(nodes, compact);
  const nodeMap = new Map(positionedNodes.map((node) => [node.id, node]));

  return (
    <div className={compact ? 'knowledge-graph knowledge-graph--compact' : 'knowledge-graph'}>
      <svg viewBox="0 0 100 100" role="img" aria-label="文章和标签关系图谱">
        <defs>
          <filter id={compact ? 'node-glow-compact' : 'node-glow'}>
            <feGaussianBlur stdDeviation="0.9" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {edges.map((edge) => {
          const source = nodeMap.get(edge.source);
          const target = nodeMap.get(edge.target);

          if (!source || !target) {
            return null;
          }

          return (
            <motion.line
              animate={reduceMotion ? { opacity: 0.28 } : { opacity: [0.18, 0.42, 0.18] }}
              className="knowledge-edge"
              initial={reduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
              key={`${edge.source}-${edge.target}`}
              transition={
                reduceMotion ? { duration: 0 } : { duration: 2.8, repeat: Infinity, repeatType: 'mirror' }
              }
              x1={source.x}
              x2={target.x}
              y1={source.y}
              y2={target.y}
            />
          );
        })}
      </svg>
      {positionedNodes.map((node, index) => (
        <motion.a
          animate={{ opacity: 1, scale: 1, x: '-50%', y: '-50%' }}
          className={`knowledge-node knowledge-node--${node.type}`}
          href={node.href}
          initial={reduceMotion ? { opacity: 1, scale: 1, x: '-50%', y: '-50%' } : { opacity: 0, scale: 0.82, x: '-50%', y: '-50%' }}
          key={node.id}
          style={{ left: `${node.x}%`, top: `${node.y}%` }}
          transition={reduceMotion ? { duration: 0 } : { delay: index * 0.035, duration: 0.32 }}
        >
          {node.label}
        </motion.a>
      ))}
    </div>
  );
}
