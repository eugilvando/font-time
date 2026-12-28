//! Cuando ni las tablas ni el nombre dicen qué tipo de fuente es, se mira el dibujo:
//! anchos iguales es monoespaciada; con remates en el pie de las letras, serifa; con
//! trazos rectos y sin remates, sans. Si el dibujo no es claro, no se arriesga.

use ttf_parser::{Face, OutlineBuilder};

#[derive(Default)]
struct Contorno {
    /// Lados en coordenadas de la fuente; las curvas, en tramos cortos.
    lados: Vec<[f32; 4]>,
    largo_recto: f32,
    largo: f32,
    actual: (f32, f32),
    inicio: (f32, f32),
}

impl Contorno {
    fn lado(&mut self, x: f32, y: f32, curva: bool) {
        let (a, b) = self.actual;
        let largo = (x - a).hypot(y - b);
        self.largo += largo;
        // Rectos de verdad: horizontales o verticales, con un pelo de holgura.
        if !curva && (x - a).abs().min((y - b).abs()) <= largo * 0.03 {
            self.largo_recto += largo;
        }
        self.lados.push([a, b, x, y]);
        self.actual = (x, y);
    }
    fn curva(&mut self, punto: impl Fn(f32) -> (f32, f32)) {
        for i in 1..=8 {
            let (x, y) = punto(i as f32 / 8.0);
            self.lado(x, y, true);
        }
    }
    /// Tinta que corta una línea horizontal: suma de los tramos dentro del dibujo.
    fn tinta(&self, y: f32) -> f32 {
        let mut cortes: Vec<(f32, i32)> = self.lados.iter().filter(|l| (l[1] <= y) != (l[3] <= y))
            .map(|l| (l[0] + (y - l[1]) / (l[3] - l[1]) * (l[2] - l[0]), if l[3] > l[1] { 1 } else { -1 }))
            .collect();
        cortes.sort_by(|a, b| a.0.total_cmp(&b.0));
        let (mut suma, mut vueltas, mut desde) = (0.0, 0, 0.0);
        for (x, sentido) in cortes {
            if vueltas == 0 { desde = x; }
            vueltas += sentido;
            if vueltas == 0 { suma += x - desde; }
        }
        suma
    }
}

impl OutlineBuilder for Contorno {
    fn move_to(&mut self, x: f32, y: f32) { self.actual = (x, y); self.inicio = (x, y); }
    fn line_to(&mut self, x: f32, y: f32) { self.lado(x, y, false); }
    fn quad_to(&mut self, x1: f32, y1: f32, x: f32, y: f32) {
        let (a, b) = self.actual;
        self.curva(|t| { let u = 1.0 - t; (u * u * a + 2.0 * u * t * x1 + t * t * x, u * u * b + 2.0 * u * t * y1 + t * t * y) });
    }
    fn curve_to(&mut self, x1: f32, y1: f32, x2: f32, y2: f32, x: f32, y: f32) {
        let (a, b) = self.actual;
        self.curva(|t| {
            let u = 1.0 - t;
            (u * u * u * a + 3.0 * u * u * t * x1 + 3.0 * u * t * t * x2 + t * t * t * x, u * u * u * b + 3.0 * u * u * t * y1 + 3.0 * u * t * t * y2 + t * t * t * y)
        });
    }
    fn close(&mut self) { let (x, y) = self.inicio; if self.actual != (x, y) { self.lado(x, y, false); } }
}

struct Medida { pie: f32, recto: f32, alto_remate: f32 }

/// Pie de una letra de astas verticales: cuánta más tinta hay abajo que a media asta.
fn medir(face: &Face, letra: char) -> Option<Medida> {
    let mut c = Contorno::default();
    let caja = face.outline_glyph(face.glyph_index(letra)?, &mut c)?;
    let (abajo, alto) = (caja.y_min as f32, (caja.y_max - caja.y_min) as f32);
    if alto <= 0.0 || c.largo <= 0.0 { return None; }
    let asta = c.tinta(abajo + alto * 0.25);
    if asta <= 0.0 { return None; }
    let pie = c.tinta(abajo + alto * 0.012) / asta;
    let mut remate = 0.0;
    while remate < 0.25 && c.tinta(abajo + alto * (remate + 0.012)) > asta * 1.25 { remate += 0.01; }
    // En proporción al grueso de una de las dos astas.
    Some(Medida { pie, recto: c.largo_recto / c.largo, alto_remate: remate * alto / (asta / 2.0) })
}

pub fn clasificar(face: &Face) -> Option<&'static str> {
    let ancho = |c: char| face.glyph_index(c).and_then(|g| face.glyph_hor_advance(g)).filter(|a| *a > 0);
    if let (Some(i), Some(l), Some(m), Some(w)) = (ancho('i'), ancho('l'), ancho('m'), ancho('W')) {
        if i == l && l == m && m == w { return Some("mono"); }
    }
    let (h, n) = (medir(face, 'H')?, medir(face, 'n')?);
    // Astas rectas y sin remates. Las redondeadas pierden tinta justo en la punta.
    let limpia = h.recto >= 0.93 && (0.88..=1.1).contains(&h.pie) && (0.8..=1.12).contains(&n.pie);
    let redondeada = h.recto >= 0.83 && (0.55..0.97).contains(&h.pie) && (0.5..0.97).contains(&n.pie);
    if (limpia || redondeada) && n.recto >= 0.45 { return Some("sans"); }
    // Con remates muy marcados basta un dibujo menos recto: así son las romanas clásicas.
    if h.pie.min(n.pie) >= 1.3 && (h.recto >= 0.6 || (h.recto >= 0.3 && h.pie.min(n.pie) >= 2.2)) {
        return Some(if h.alto_remate >= 0.6 && h.recto >= 0.85 { "slab" } else { "serif" });
    }
    None
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn una_manuscrita_no_se_arriesga() {
        let b = include_bytes!("../../tests/fixtures/GochiHand-Regular.ttf");
        assert_eq!(clasificar(&Face::parse(b, 0).unwrap()), None);
    }
    /// Letras de mentira: un asta con y sin remates.
    #[test]
    fn el_pie_distingue_los_remates() {
        let dibuja = |puntos: &[(f32, f32)]| {
            let mut c = Contorno::default();
            c.move_to(puntos[0].0, puntos[0].1);
            for p in &puntos[1..] { c.line_to(p.0, p.1); }
            c.close();
            c
        };
        let lisa = dibuja(&[(0.0, 0.0), (0.0, 700.0), (80.0, 700.0), (80.0, 0.0)]);
        assert_eq!((lisa.tinta(5.0), lisa.tinta(350.0)), (80.0, 80.0));
        let remate = dibuja(&[(-60.0, 0.0), (-60.0, 40.0), (0.0, 40.0), (0.0, 700.0), (80.0, 700.0), (80.0, 40.0), (140.0, 40.0), (140.0, 0.0)]);
        assert_eq!((remate.tinta(5.0), remate.tinta(350.0)), (200.0, 80.0));
        assert!(remate.largo_recto / remate.largo > 0.99);
    }
}
