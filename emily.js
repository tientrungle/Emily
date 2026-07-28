const secFixed = $('.x-section[sticky-for]')
const secUnFixed = $(`#${$(secFixed).first().attr('sticky-for')}`)
window.location.pathname == "/" ? $(secUnFixed, secFixed).addClass('menu-fixed') : ''
$(window).scroll(() => {
    if ($(secUnFixed).offset()?.top > $(secUnFixed).outerHeight() + 50) {
        $(secFixed).css({ "opacity": "1", "visibility": "visible", "height": "auto" });
        $(secUnFixed).css({ "opacity": "0", "visibility": "hidden", "height": "0" });
    } else {
        $(secFixed).css({ "opacity": "0", "visibility": "hidden", "height": "0" });
        $(secUnFixed).css({ "opacity": "1", "visibility": "visible", "height": "auto" });
    }
});
