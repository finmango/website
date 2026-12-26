/* Food near you, and a grocery-access check that uses the USDA's own definitions. */
(function () {
  const { $, wire, picked } = FMTool;
  function near() {
    const zip = $('zip').value.replace(/\D/g, '').slice(0, 5), h = FMLocal.help(zip); if ($('zip').value !== zip) $('zip').value = zip;
    $('near').textContent = h ? 'Start with ' + h.name + '.' : zip.length === 5 ? 'Call 211. They know what’s open near you.' : 'Start with your ZIP code.';
    $('local').hidden = !h; if (h) { $('local-name').textContent = h.name; $('local-link').href = h.url; }
  }
  $('zip').addEventListener('input', near);
  // USDA: low access is more than 1 mile from a large grocery store in a city, or 10 miles in the country.
  // It also flags homes without a car that are more than half a mile away.
  function access() {
    const city = picked('place') === 'city', miles = Number($('miles').value), car = picked('car') === 'yes', far = city ? 1 : 10;
    $('miles-out').textContent = miles === 30 ? '30+ miles' : miles + (miles === 1 ? ' mile' : ' miles');
    const low = miles > far, stuck = !car && miles > 0.5;
    $('hard').textContent = low ? 'Yes. That’s farther than it should be.' : stuck ? 'Yes. Without a car, that’s far.' : 'No. You’re closer than many people.';
    $('hard-why').textContent = low ? 'The USDA calls it “low access” when the nearest big grocery store is more than ' + (city ? '1 mile away in a city or suburb.' : '10 miles away in the country.') : stuck ? 'The USDA also counts homes with no car that are more than half a mile from a big grocery store.' : 'The USDA’s line is ' + (city ? '1 mile in a city or suburb' : '10 miles in the country') + (car ? '.' : ', or half a mile if you don’t have a car.');
    $('hard-row').className = 'check ' + (low || stuck ? 'no' : 'yes');
  }
  wire(document.getElementById('access'), access); near(); access();
})();
