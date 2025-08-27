window.addEventListener("load", main);

function main() {
  let header = document.getElementsByTagName("header")[0];
  let footer = document.getElementsByTagName("footer")[0];
  header.innerHTML = '<p><a href="index.html">Index</a> <a href="simulation.html">Simulation</a> <a href="bibliography.html">References</a> <a href="details.html">Details</a> <a href="finalThoughts.html">Final Thoughts</a></p>';
  footer.innerHTML = '<p><a href="index.html">Index</a> <a href="simulation.html">Simulation</a> <a href="bibliography.html">References</a> <a href="details.html">Details</a> <a href="finalThoughts.html">Final Thoughts</a></p>';
}
