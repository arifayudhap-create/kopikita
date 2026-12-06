(function ($) {
    "use strict";

    // Ganti nomor WhatsApp admin di sini (format internasional tanpa tanda +)
    var WHATSAPP_ADMIN = "6287830734620";
    var DISCOUNT_RATE = 0.20;

    function formatRupiah(angka) {
        return "Rp " + Number(angka).toLocaleString("id-ID");
    }

    var toastTimer = null;
    function showToast(message) {
        var $toast = $('#kk-toast');
        if (!$toast.length) {
            $toast = $('<div id="kk-toast" class="kk-toast" role="status" aria-live="polite"></div>').appendTo('body');
        }
        $toast.text(message).addClass('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () {
            $toast.removeClass('show');
        }, 3000);
    }

    $(document).ready(function () {
        // 1. Navbar glassmorphism saat scroll + dropdown submenu halus
        function handleNavbarScroll() {
            if ($(window).scrollTop() > 40) {
                $('.nav-bar').addClass('nav-scrolled');
            } else {
                $('.nav-bar').removeClass('nav-scrolled');
            }
        }
        handleNavbarScroll();
        $(window).on('scroll', handleNavbarScroll);

        function toggleNavbarMethod() {
            var $dropdown = $('.navbar .dropdown');
            $dropdown.off('mouseenter mouseleave');
            if ($(window).width() > 992) {
                $dropdown.on('mouseenter', function () {
                    $(this).addClass('show');
                    $(this).find('.dropdown-toggle').attr('aria-expanded', 'true');
                    $(this).find('.dropdown-menu').addClass('show');
                }).on('mouseleave', function () {
                    $(this).removeClass('show');
                    $(this).find('.dropdown-toggle').attr('aria-expanded', 'false');
                    $(this).find('.dropdown-menu').removeClass('show');
                });
            }
        }
        toggleNavbarMethod();
        $(window).on('resize', toggleNavbarMethod);

        // Smooth scroll dengan offset navbar mengambang untuk anchor #menu-section / #order-section / #order-form
        $('a[href^="#"]').not('[href="#"]').on('click', function (e) {
            var targetId = $(this).attr('href');
            var $target = $(targetId);
            if ($target.length) {
                e.preventDefault();
                if ($('#navbarCollapse').hasClass('show')) {
                    $('#navbarCollapse').collapse('hide');
                }
                $('html, body').animate({
                    scrollTop: $target.offset().top - 86
                }, 650, 'easeInOutExpo');
            }
        });

        // Mencegah ikon sosial media href="#" melompat ke atas halaman
        $('.js-social-soon').on('click', function (e) {
            e.preventDefault();
            showToast('Link media sosial Kopi Kita segera hadir! Pesan langsung via web/WhatsApp.');
        });

        // 2. Scroll Reveal Animation (halus, tidak berlebihan)
        var revealNodes = document.querySelectorAll('.kk-reveal');
        if ('IntersectionObserver' in window && revealNodes.length) {
            var observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry, idx) {
                    if (entry.isIntersecting) {
                        setTimeout(function () {
                            entry.target.classList.add('is-visible');
                        }, Math.min(idx * 55, 200));
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.1 });

            revealNodes.forEach(function (node) {
                observer.observe(node);
            });
        } else {
            $('.kk-reveal').addClass('is-visible');
        }

        // 3. Filter Tab Menu (Semua / Hot Coffee / Ice Coffee)
        $('.menu-tab-btn').on('click', function () {
            var $btn = $(this);
            var filter = $btn.data('filter');
            $('.menu-tab-btn').removeClass('active');
            $btn.addClass('active');

            var $cols = $('.menu-column-anim');
            $cols.css({ opacity: 0, transform: 'translateY(8px)' });

            setTimeout(function () {
                if (filter === 'all') {
                    $cols.removeClass('menu-column-hidden col-lg-8 mx-auto').addClass('col-lg-6 px-lg-4');
                } else {
                    $cols.each(function () {
                        var $col = $(this);
                        if ($col.data('category') === filter) {
                            $col.removeClass('menu-column-hidden col-lg-6 px-lg-4').addClass('col-lg-8 mx-auto');
                        } else {
                            $col.addClass('menu-column-hidden');
                        }
                    });
                }
                requestAnimationFrame(function () {
                    var $visibleCols = $('.menu-column-anim:not(.menu-column-hidden)');
                    $visibleCols.find('.kk-reveal').addClass('is-visible');
                    $visibleCols.css({
                        opacity: 1,
                        transform: 'translateY(0)'
                    });
                });
            }, 140);
        });

        // 4. Hitung estimasi harga & diskon 20% otomatis
        function updateOrderSummary() {
            var $menu = $('#order-menu');
            var $qty = $('#order-qty');
            if (!$menu.length || !$qty.length) {
                return;
            }
            var unitPrice = parseInt($menu.find('option:selected').data('price'), 10) || 0;
            var qty = parseInt($qty.val(), 10) || 1;
            var normalTotal = unitPrice * qty;
            var discountAmount = Math.round(normalTotal * DISCOUNT_RATE);
            var finalTotal = normalTotal - discountAmount;

            $('#summary-normal').text(formatRupiah(normalTotal));
            $('#summary-discount').text("- " + formatRupiah(discountAmount));
            $('#summary-total').text(formatRupiah(finalTotal));
        }

        if ($('#order-form').length) {
            var params = new URLSearchParams(window.location.search);
            var paramMenu = params.get('menu');
            var paramTemp = params.get('temp');
            if (paramMenu && $('#order-menu option[value="' + paramMenu + '"]').length) {
                $('#order-menu').val(paramMenu);
            }
            if (paramTemp && $('#order-temp option[value="' + paramTemp + '"]').length) {
                $('#order-temp').val(paramTemp);
            }
            if (paramMenu || paramTemp) {
                showToast('Menu ' + (paramMenu || '') + ' (' + (paramTemp || '') + ') sudah dipilih!');
            }
        }

        $('#order-menu, #order-qty').on('change', updateOrderSummary);
        updateOrderSummary();

        // 5. Klik baris menu kopi -> auto-pilih ke form order
        $('.menu-row-item').on('click', function () {
            var $card = $(this);
            var menuVal = $card.data('menu');
            var tempVal = $card.data('temp');

            $('.menu-row-item').removeClass('menu-selected');
            $card.addClass('menu-selected');

            var $targetSec = $('#order-section').length ? $('#order-section') : ($('#order-form').length ? $('#order-form') : null);

            if ($targetSec && $targetSec.length) {
                $('#order-menu').val(menuVal);
                if (tempVal) {
                    $('#order-temp').val(tempVal);
                }
                updateOrderSummary();
                showToast('Dipilih: ' + menuVal + ' (' + (tempVal || 'Ice') + ') — lanjut isi detail pemesan!');

                $('html, body').animate({
                    scrollTop: $targetSec.offset().top - 86
                }, 650, 'easeInOutExpo', function () {
                    $('#order-name').focus();
                });
            } else {
                window.location.href = 'reservation.html?menu=' + encodeURIComponent(menuVal) + '&temp=' + encodeURIComponent(tempVal || 'Ice');
            }
        });

        // 6. Submit form pemesanan -> tampilkan ringkasan & langsung buka WhatsApp
        $('#order-form').on('submit', function (e) {
            e.preventDefault();
            var name = $.trim($('#order-name').val());
            var location = $.trim($('#order-location').val());
            var $selectedMenu = $('#order-menu option:selected');
            var menuName = $selectedMenu.val();
            var unitPrice = parseInt($selectedMenu.data('price'), 10) || 0;
            var temp = $('#order-temp').val();
            var sugar = $('#order-sugar').val();
            var qty = parseInt($('#order-qty').val(), 10) || 1;
            var payment = $('#order-payment').val() || 'Tunai (COD Kampus)';
            var notes = $.trim($('#order-notes').val());

            var normalTotal = unitPrice * qty;
            var discountAmount = Math.round(normalTotal * DISCOUNT_RATE);
            var finalTotal = normalTotal - discountAmount;

            var waText = "Halo Kopi Kita! Saya mau pesan:%0A"
                + "- Nama: " + encodeURIComponent(name) + "%0A"
                + "- Lokasi/WA: " + encodeURIComponent(location) + "%0A"
                + "- Menu: " + encodeURIComponent(menuName + " (" + temp + ", " + sugar + ")") + "%0A"
                + "- Jumlah: " + qty + " Cup%0A"
                + "- Pembayaran: " + encodeURIComponent(payment) + "%0A";

            if (notes) {
                waText += "- Catatan Khusus: " + encodeURIComponent(notes) + "%0A";
            }

            waText += "- Harga Normal: " + encodeURIComponent(formatRupiah(normalTotal)) + "%0A"
                + "- Diskon 20%: -" + encodeURIComponent(formatRupiah(discountAmount)) + "%0A"
                + "- Total Bayar: *" + encodeURIComponent(formatRupiah(finalTotal)) + "*";

            var waUrl = "https://wa.me/" + WHATSAPP_ADMIN + "?text=" + waText;

            var safeName = $('<div>').text(name).html();
            var safeLocation = $('<div>').text(location).html();
            var safeMenu = $('<div>').text(menuName + " (" + temp + ", " + sugar + ")").html();
            var safePayment = $('<div>').text(payment).html();
            var safeNotes = notes ? $('<div>').text(notes).html() : '';

            var resultHtml = '<strong>Ringkasan Pesanan Siap Dikirim!</strong><br>' +
                'Pemesan: ' + safeName + ' (' + safeLocation + ')<br>' +
                'Pesanan: ' + qty + 'x ' + safeMenu + '<br>' +
                'Pembayaran: ' + safePayment + '<br>';

            if (safeNotes) {
                resultHtml += 'Catatan: <em>' + safeNotes + '</em><br>';
            }

            resultHtml += 'Total Bayar (Diskon 20%): <strong>' + formatRupiah(finalTotal) + '</strong><br>' +
                '<a href="' + waUrl + '" target="_blank" rel="noopener" class="btn btn-sm btn-success mt-2 font-weight-bold">' +
                '<i class="fab fa-whatsapp mr-1"></i> Buka WhatsApp Sekarang</a>';

            $('#order-result').html(resultHtml).fadeIn();

            // Direct auto-open WhatsApp in new tab for seamless checkout
            window.open(waUrl, '_blank');

            showToast('Pesanan berhasil dibuat! Membuka WhatsApp...');
        });

        // 7. Submit form klaim promo 20%
        $('#promo-form').on('submit', function (e) {
            e.preventDefault();
            var email = $.trim($('#promo-email').val());
            if (!email) {
                return;
            }
            var safeEmail = $('<div>').text(email).html();
            $('#promo-feedback')
                .html('Voucher promo <strong>DISKON 20%</strong> aktif untuk <strong>' + safeEmail + '</strong>! Silakan langsung pesan di menu Order.')
                .fadeIn();
            $('#promo-email').val('');
            showToast('Voucher diskon 20% aktif!');
        });

        // 8. Submit form saran & keluhan di footer
        $('#feedback-form').on('submit', function (e) {
            e.preventDefault();
            var feedback = $.trim($('#feedback-input').val());
            if (!feedback) {
                return;
            }
            $('#feedback-status').text('Terima kasih! Masukan kamu sudah kami catat.').fadeIn();
            $('#feedback-input').val('');
            showToast('Terima kasih atas masukannya!');
        });

        // 9. Submit form halaman kontak
        $('#contact-form').on('submit', function (e) {
            e.preventDefault();
            var name = $.trim($('#contact-name').val());
            var subject = $.trim($('#contact-subject').val());
            var safeName = $('<div>').text(name).html();
            var safeSubject = $('<div>').text(subject).html();

            $('#contact-result')
                .html('Terima kasih <strong>' + safeName + '</strong>! Pesan mengenai <em>"' + safeSubject + '"</em> sudah tercatat. Tim Kopi Kita akan segera menghubungi kamu.')
                .fadeIn();
            this.reset();
            showToast('Pesan kamu berhasil dikirim!');
        });
    });

    // Back to top button
    $(window).scroll(function () {
        if ($(this).scrollTop() > 100) {
            $('.back-to-top').fadeIn('slow');
        } else {
            $('.back-to-top').fadeOut('slow');
        }
    });
    $('.back-to-top').click(function () {
        $('html, body').animate({scrollTop: 0}, 1200, 'easeInOutExpo');
        return false;
    });

    // Testimonials carousel
    if ($(".testimonial-carousel").length) {
        $(".testimonial-carousel").owlCarousel({
            autoplay: true,
            smartSpeed: 1200,
            margin: 24,
            dots: true,
            loop: true,
            center: true,
            responsive: {
                0:{
                    items:1
                },
                576:{
                    items:1
                },
                768:{
                    items:2
                },
                992:{
                    items:3
                }
            }
        });
    }

})(jQuery);
