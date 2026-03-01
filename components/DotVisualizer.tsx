
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

const DotVisualizer: React.FC = () => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 400;
    const height = 400;
    const svg = d3.select(svgRef.current)
      .attr('viewBox', `0 0 ${width} ${height}`)
      .style('overflow', 'visible');

    svg.selectAll('*').remove();

    const nodes = d3.range(30).map(() => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 3 + 1,
      opacity: Math.random() * 0.5 + 0.2
    }));

    const dots = svg.selectAll('circle')
      .data(nodes)
      .enter()
      .append('circle')
      .attr('cx', d => d.x)
      .attr('cy', d => d.y)
      .attr('r', d => d.r)
      .attr('fill', '#3b82f6')
      .attr('opacity', d => d.opacity);

    const animate = () => {
      dots.transition()
        .duration(2000 + Math.random() * 3000)
        .attr('opacity', () => Math.random() * 0.6 + 0.1)
        .on('end', animate);
    };

    animate();

    return () => {
      dots.interrupt();
    };
  }, []);

  return (
    <div className="absolute top-0 right-0 -z-10 opacity-20 pointer-events-none">
      <svg ref={svgRef} width="100%" height="100%" />
    </div>
  );
};

export default DotVisualizer;
